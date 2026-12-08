#!/usr/bin/env bash
# Crea las dos reglas de CSP por ruta descritas en docs/cloudflare-security-headers.md.
#
#   ./scripts/cloudflare-csp-rules.sh --dry-run   # solo muestra lo que enviaría (no necesita token)
#   ./scripts/cloudflare-csp-rules.sh             # aplica (pide el token sin mostrarlo)
#   ./scripts/cloudflare-csp-rules.sh --fix-order # como aplica, pero además
#     re-POSTea forzadas las reglas de ruta aunque sus valores ya coincidan
#     (repara un orden heredado donde la base quedó última; ver regla de orden)
#
# Token: permisos "Zone > Transform Rules > Edit" y "Zone > Zone > Read", limitado a tooltician.com.
# Idempotente: hace upsert por expresión. Nota API (verificado 2026-09-21):
# el PUT por regla (.../rules/{id}) rechaza Bearer tokens (10405/405), pero
# POST (crear) y DELETE sí funcionan; por eso el upsert es POST de la nueva
# + DELETE de las anteriores. Seguro ante fallos: si el POST falla, la regla
# vieja sigue intacta; la nueva siempre queda última, que es la que gana
# ("last rule wins") entre expresiones no solapadas.
# Regla de orden (plan 043): cualquier re-POST de la base DEBE ir seguido de
# un re-POST forzado de las reglas de ruta; si no, la base queda última y las
# reglas de ruta pierden ("last rule wins"). Ver `base_changed` abajo.
set -euo pipefail

DOMAIN="tooltician.com"
CF="https://api.cloudflare.com/client/v4"
DOC="$(cd "$(dirname "$0")/.." && pwd)/docs/cloudflare-security-headers.md"
DRY_RUN=0
FIX_ORDER=0
[[ "${1:-}" == "--dry-run" ]] && DRY_RUN=1
[[ "${1:-}" == "--fix-order" ]] && FIX_ORDER=1

command -v jq >/dev/null   || { echo "Falta jq (sudo apt install jq)"; exit 1; }
command -v curl >/dev/null || { echo "Falta curl"; exit 1; }

# CSP exactas desde el doc: línea 1 = base host-wide, 2 = tooltician-site, 3 = chile-hub.
# También se obtiene la Permissions-Policy de la regla host-wide para corregirla
# de forma idempotente junto con CSP, sin alterar sus otros encabezados.
CSP_BASE=$(grep '^default-src' "$DOC" | sed -n 1p)
CSP_SITE=$(grep '^default-src' "$DOC" | sed -n 2p)
CSP_HUB=$(grep '^default-src' "$DOC" | sed -n 3p)
PERMISSIONS_POLICY=$(awk '
  /^### `Permissions-Policy`$/ { in_policy = 1; next }
  in_policy && /^```txt$/ { in_block = 1; next }
  in_block && /^```$/ { exit }
  in_block { print; exit }
' "$DOC")
[[ $(grep -o 'static.cloudflareinsights.com' <<<"$CSP_SITE" | wc -l) -eq 1 ]] || { echo "CSP_SITE inesperada"; exit 1; }
[[ -n "$PERMISSIONS_POLICY" && "$PERMISSIONS_POLICY" != *web-share* ]] || { echo "Permissions-Policy vacía o contiene web-share no reconocido"; exit 1; }
# ADR-020 (2026-09-21): el contador GoatCounter se retiró por falta de cuenta
# del mantenedor — ningún origen suyo puede volver a ninguna regla.
[[ "$CSP_BASE" != *goatcounter* && "$CSP_BASE" != *zgo.at* ]] || { echo "CSP_BASE no debe incluir GoatCounter"; exit 1; }
[[ "$CSP_SITE" != *goatcounter* && "$CSP_SITE" != *zgo.at* ]] || { echo "CSP_SITE no debe incluir GoatCounter"; exit 1; }
[[ "$CSP_HUB" != *goatcounter* && "$CSP_HUB" != *zgo.at* ]] || { echo "CSP_HUB no debe incluir GoatCounter"; exit 1; }

DESC_SITE="CSP tooltician-site + Cloudflare Web Analytics"
DESC_HUB="CSP chile-hub + Cloudflare Web Analytics"
EXPR_BASE='(http.host eq "tooltician.com")'
EXPR_SITE='(http.host eq "tooltician.com" and (http.request.uri.path eq "/" or starts_with(http.request.uri.path, "/en/") or starts_with(http.request.uri.path, "/es/")))'
EXPR_HUB='(http.host eq "tooltician.com" and starts_with(http.request.uri.path, "/chile-hub/"))'

rule_json() { # $1 descripción, $2 expresión, $3 CSP
  jq -n --arg d "$1" --arg e "$2" --arg c "$3" '{
    action: "rewrite", description: $d, expression: $e, enabled: true,
    action_parameters: { headers: { "Content-Security-Policy": { operation: "set", value: $c } } } }'
}

if [[ $DRY_RUN -eq 1 ]]; then
  echo "== DRY RUN: no se llama a la API =="
  printf 'Permissions-Policy base deseada: %s\n' "$PERMISSIONS_POLICY"
  rule_json "$DESC_SITE" "$EXPR_SITE" "$CSP_SITE" | jq .
  rule_json "$DESC_HUB"  "$EXPR_HUB"  "$CSP_HUB"  | jq .
  exit 0
fi

if [[ -z "${CF_API_TOKEN:-}" ]]; then
  read -r -s -p "Cloudflare API token: " CF_API_TOKEN; echo
fi
api() { curl -sS -H "Authorization: Bearer $CF_API_TOKEN" -H "Content-Type: application/json" "$@"; }
need_ok() { jq -e '.success == true' >/dev/null <<<"$1" || { echo "Error de la API:"; jq '.errors' <<<"$1"; exit 1; }; }

echo "1) Verificando token…"
R=$(api "$CF/user/tokens/verify"); need_ok "$R"
[[ $(jq -r .result.status <<<"$R") == "active" ]] || { echo "Token no activo"; exit 1; }

echo "2) Buscando la zona $DOMAIN…"
R=$(api "$CF/zones?name=$DOMAIN"); need_ok "$R"
ZONE_ID=$(jq -r '.result[0].id // empty' <<<"$R")
[[ -n "$ZONE_ID" ]] || { echo "Zona no encontrada (¿el token tiene Zone:Read?)"; exit 1; }
echo "   zone_id=$ZONE_ID"

echo "3) Leyendo el ruleset de cabeceras de respuesta…"
R=$(api "$CF/zones/$ZONE_ID/rulesets/phases/http_response_headers_transform/entrypoint"); need_ok "$R"
RULESET_ID=$(jq -r .result.id <<<"$R")
echo "$R" | jq -r '.result.rules[]? | "   existente: \(.description // "(sin descripción)")"'
jq -e '[.result.rules[]? | select((.expression // "") | contains("tooltician.com"))] | length > 0' >/dev/null <<<"$R" \
  || { echo "No veo la regla base de tooltician.com; abortando por seguridad."; exit 1; }

upsert_rule() { # $1 descripción, $2 expresión, $3 CSP, $4 force (opcional)
  # Match por expresión (estable aunque cambie la descripción, p. ej. al
  # retirar un origen). POST crea al final (= la que gana); después se
  # borran las anteriores con la misma expresión, si las hay.
  local out del
  local -a old_ids
  mapfile -t old_ids < <(jq -r --arg e "$2" '.result.rules[]? | select(.expression == $e) | .id' <<<"$R")
  # Si ya existe con el mismo valor, no hay nada que hacer (idempotente),
  # salvo que el llamante pida "force" (ver regla de orden en la cabecera).
  if [[ "${4:-}" != "force" ]] && jq -e --arg e "$2" --arg c "$3" '[.result.rules[]? | select(.expression == $e and (.action_parameters.headers."Content-Security-Policy".value // "") == $c)] | length > 0' >/dev/null <<<"$R"; then
    echo "   sin cambios: $1"; return
  fi
  out=$(rule_json "$1" "$2" "$3" | api -X POST --data @- "$CF/zones/$ZONE_ID/rulesets/$RULESET_ID/rules")
  need_ok "$out"; echo "   creada: $1"
  if ((${#old_ids[@]} > 0)); then
    for del in "${old_ids[@]}"; do
      out=$(api -X DELETE "$CF/zones/$ZONE_ID/rulesets/$RULESET_ID/rules/$del")
      need_ok "$out"; echo "   retirada anterior: $del"
    done
  fi
}
echo "4) Creando/actualizando reglas (al final, debajo de la base)…"
# La base gestiona más headers que CSP y Permissions-Policy (Referrer-Policy,
# ...): solo se actualizan esos dos valores y los demás se preservan.
base_cur=$(jq -c --arg e "$EXPR_BASE" '[.result.rules[]? | select(.expression == $e)][0] // empty' <<<"$R")
[[ -n "$base_cur" ]] || { echo "No veo la regla base de tooltician.com; abortando por seguridad."; exit 1; }
base_changed=0
current_base_csp=$(jq -r '.action_parameters.headers."Content-Security-Policy".value // ""' <<<"$base_cur")
current_base_permissions=$(jq -r '.action_parameters.headers."Permissions-Policy".value // ""' <<<"$base_cur")
if [[ "$current_base_csp" == "$CSP_BASE" && "$current_base_permissions" == "$PERMISSIONS_POLICY" ]]; then
  echo "   sin cambios: CSP y Permissions-Policy (base)"
else
  base_changed=1
  out=$(jq --arg c "$CSP_BASE" --arg p "$PERMISSIONS_POLICY" '.description = "CSP" | {action, description, expression, enabled, action_parameters: (.action_parameters | .headers."Content-Security-Policy".value = $c | .headers."Permissions-Policy" = {operation: "set", value: $p})}' <<<"$base_cur" | api -X POST --data @- "$CF/zones/$ZONE_ID/rulesets/$RULESET_ID/rules")
  need_ok "$out"; echo "   creada: CSP base y Permissions-Policy actualizadas"
  out=$(api -X DELETE "$CF/zones/$ZONE_ID/rulesets/$RULESET_ID/rules/$(jq -r '.id' <<<"$base_cur")")
  need_ok "$out"; echo "   retirada anterior: $(jq -r '.id' <<<"$base_cur")"
fi
# Regla de orden: si la base se re-POSTeó (quedó última), las reglas de ruta
# se re-POSTean forzadas después para que vuelvan a ganar. --fix-order fuerza
# ese re-POST aunque los valores ya coincidan (repara un orden heredado).
[[ $FIX_ORDER -eq 1 ]] && base_changed=1
upsert_rule "$DESC_SITE" "$EXPR_SITE" "$CSP_SITE" "$([[ $base_changed -eq 1 ]] && echo force)"
upsert_rule "$DESC_HUB"  "$EXPR_HUB"  "$CSP_HUB"  "$([[ $base_changed -eq 1 ]] && echo force)"

echo "5) Verificando (espera 10 s a la propagación)…"
sleep 10
FAIL=0
for p in / /en/ /es/ /chile-hub/ /polla/; do
  n=$(curl -sSI "https://$DOMAIN$p" | grep -ci '^content-security-policy' || true)
  [[ "$n" == "1" ]] && s=OK || { s="FALLA (headers=$n)"; FAIL=1; }
  echo "   $p -> $s"
done
curl -sSI "https://$DOMAIN/chile-hub/" | grep -i '^content-security-policy' | grep -qi 'goatcounter\|zgo\.at' \
  && { echo "   /chile-hub/ permite el contador retirado: FALLA"; FAIL=1; } || echo "   /chile-hub/ sin contador: OK"
curl -sSI "https://$DOMAIN/polla/" | grep -i '^content-security-policy' | grep -qi 'cloudflareinsights\|goatcounter\|zgo\.at' \
  && { echo "   /polla/ permite analítica: FALLA"; FAIL=1; } || echo "   /polla/ sin analítica: OK"
# Aserción de efecto (plan 043): no basta con que cada ruta tenga UNA CSP;
# las rutas del sitio deben servir la política CON los orígenes de Insights.
INSIGHTS_PATHS=(/ /en/ /es/ /chile-hub/)
GA4_PATHS=(/ /en/ /es/)
ADS_DENY_PATHS=(/ /en/ /es/ /chile-hub/ /polla/)
for p in "${INSIGHTS_PATHS[@]}"; do
  curl -sSI "https://$DOMAIN$p" | grep -i '^content-security-policy' | grep -q 'static.cloudflareinsights.com' \
    || { echo "   $p sin orígenes de Cloudflare Insights: FALLA"; FAIL=1; }
done
for p in "${GA4_PATHS[@]}"; do
  for host in analytics.google.com www.google.com; do
    curl -sSI "https://$DOMAIN$p" | grep -i '^content-security-policy' | grep -q "https://$host" \
      || { echo "   $p sin origen GA4 $host: FALLA"; FAIL=1; }
  done
done
hub_csp=$(curl -sSI "https://$DOMAIN/chile-hub/" | grep -i '^content-security-policy' || true)
for host in analytics.google.com www.google.com; do
  [[ "$hub_csp" != *"https://$host"* ]] \
    || { echo "   /chile-hub/ permite el origen GA4 $host: FALLA"; FAIL=1; }
done
[[ -n "$hub_csp" ]] && echo "   /chile-hub/ sin orígenes GA4: OK"
for p in "${ADS_DENY_PATHS[@]}"; do
  curl -sSI "https://$DOMAIN$p" | grep -i '^content-security-policy' | grep -qi 'doubleclick\|googleadservices\|googlesyndication' \
    && { echo "   $p permite un origen de Google Ads: FALLA"; FAIL=1; } || true
done
curl -sSI "https://$DOMAIN/es/" | grep -i '^permissions-policy' | grep -qi 'web-share' \
  && { echo "   /es/ incluye la función no reconocida web-share: FALLA"; FAIL=1; } || echo "   /es/ sin la función no reconocida web-share: OK"
for p in / /es/ /polla/; do
  curl -sSI "https://$DOMAIN$p" | grep -i '^permissions-policy' | grep -qF "$PERMISSIONS_POLICY" \
    || { echo "   $p no sirve la Permissions-Policy documentada: FALLA"; FAIL=1; }
done
[[ $FAIL -eq 0 ]] && echo "Listo." || { echo "Revisa las FALLAS (ver 'Verify the rules override' en el doc)."; exit 1; }
