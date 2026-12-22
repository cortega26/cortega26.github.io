#!/usr/bin/env bash
# Reglas de borde de Cloudflare para agent readiness en tooltician.com.
# Complementa a scripts/cloudflare-csp-rules.sh (no toca las reglas CSP).
#
#   ./scripts/cloudflare-agent-readiness.sh --dry-run   # muestra las reglas (sin token ni red)
#   ./scripts/cloudflare-agent-readiness.sh             # aplica (pide el token sin mostrarlo)
#   ./scripts/cloudflare-agent-readiness.sh --remove    # retira solo las reglas "Agent readiness:"
#
# Token: permisos "Zone > Zone > Read" y "Zone > Transform Rules > Edit",
# limitado a tooltician.com. Las reglas se aplican en:
#   - http_request_transform (URL Rewrite): Accept: text/markdown -> index.md
#   - http_response_headers_transform (Response Header Transform):
#       Vary: Accept en HTML y Markdown, Content-Type de Markdown,
#       Link de descubrimiento en /, Content-Type+CORS de ai-catalog.json.
# Idempotente: POST crea la regla al final (gana entre reglas no solapadas) y
# DELETE retira las copias anteriores con la misma descripción. Si el POST
# falla, la regla anterior sigue intacta. Ver docs/agent-readiness.md.
set -euo pipefail

DOMAIN="tooltician.com"
CF="https://api.cloudflare.com/client/v4"
MODE="apply"
case "${1:-}" in
  --dry-run) MODE="dry-run" ;;
  --remove) MODE="remove" ;;
  "") ;;
  *) echo "Uso: $0 [--dry-run|--remove]"; exit 1 ;;
esac

command -v jq >/dev/null || { echo "Falta jq (sudo apt install jq)"; exit 1; }
command -v curl >/dev/null || { echo "Falta curl"; exit 1; }

URL_RULE_DESC="Agent readiness: Markdown negotiation to index.md"
LINK_RULE_DESC="Agent readiness: Link discovery headers"
VARY_RULE_DESC="Agent readiness: Vary Accept (HTML and Markdown)"
MDCT_RULE_DESC="Agent readiness: Markdown Content-Type"
ARDCT_RULE_DESC="Agent readiness: ARD ai-catalog Content-Type and CORS"

url_rewrite_rule() {
  jq -n \
    --arg d "$URL_RULE_DESC" \
    --arg e "(http.host eq \"$DOMAIN\" and lower(http.request.headers[\"accept\"][0]) contains \"text/markdown\" and ends_with(http.request.uri.path, \"/\"))" \
    --arg p 'concat(http.request.uri.path, "index.md")' \
    '{
      action: "rewrite",
      description: $d,
      expression: $e,
      enabled: true,
      action_parameters: { uri: { path: { expression: $p } } }
    }'
}

rh_rule() { # $1 descripción, $2 expresión, $3 headers JSON
  jq -n --arg d "$1" --arg e "$2" --argjson h "$3" \
    '{ action: "rewrite", description: $d, expression: $e, enabled: true, action_parameters: { headers: $h } }'
}

link_rule() {
  local h
  h=$(jq -n --arg v '</.well-known/ai-catalog.json>; rel="ai-catalog", </llms.txt>; rel="describedby"' \
    '{ "Link": { operation: "set", value: $v } }')
  rh_rule "$LINK_RULE_DESC" "(http.host eq \"$DOMAIN\" and http.request.uri.path eq \"/\")" "$h"
}

vary_rule() {
  local h
  h=$(jq -n --arg v 'Accept, Accept-Encoding' \
    '{ "Vary": { operation: "set", value: $v } }')
  rh_rule "$VARY_RULE_DESC" \
    "(http.host eq \"$DOMAIN\" and (lower(http.request.headers[\"accept\"][0]) contains \"text/markdown\" or ends_with(http.request.uri.path, \"/\")))" \
    "$h"
}

md_type_rule() {
  local h
  h=$(jq -n --arg v 'text/markdown; charset=utf-8' \
    '{ "Content-Type": { operation: "set", value: $v } }')
  rh_rule "$MDCT_RULE_DESC" \
    "(http.host eq \"$DOMAIN\" and lower(http.request.headers[\"accept\"][0]) contains \"text/markdown\" and (ends_with(http.request.uri.path, \"/\") or ends_with(http.request.uri.path, \".md\")))" \
    "$h"
}

ard_type_rule() {
  local h
  h=$(jq -n '{
    "Content-Type": { operation: "set", value: "application/ai-catalog+json; charset=utf-8" },
    "Access-Control-Allow-Origin": { operation: "set", value: "*" }
  }')
  rh_rule "$ARDCT_RULE_DESC" \
    "(http.host eq \"$DOMAIN\" and http.request.uri.path eq \"/.well-known/ai-catalog.json\")" \
    "$h"
}

if [[ "$MODE" == "dry-run" ]]; then
  echo "== DRY RUN: no se llama a la API =="
  echo "-- URL Rewrite (http_request_transform) --"
  url_rewrite_rule | jq .
  echo "-- Response Header Transform (http_response_headers_transform) --"
  link_rule | jq .
  vary_rule | jq .
  md_type_rule | jq .
  ard_type_rule | jq .
  echo "Aplicar con: CF_API_TOKEN=... $0"
  echo "Token: Zone:Read + Zone Transform Rules:Edit (limitado a $DOMAIN)."
  exit 0
fi

if [[ -z "${CF_API_TOKEN:-}" ]]; then
  read -r -s -p "Cloudflare API token: " CF_API_TOKEN; echo
fi
[[ -n "${CF_API_TOKEN:-}" ]] || { echo "Token vacío"; exit 1; }

api() {
  curl -sS -H "Authorization: Bearer $CF_API_TOKEN" \
    -H "Content-Type: application/json" "$@"
}
need_ok() {
  jq -e '.success == true' >/dev/null <<<"$1" || {
    echo "Error de la API:"
    jq '.errors' <<<"$1"
    exit 1
  }
}

echo "1) Verificando token y zona $DOMAIN…"
R=$(api "$CF/user/tokens/verify")
if jq -e '.success == true and .result.status == "active"' >/dev/null <<<"$R"; then
  echo "   token activo (user token)"
else
  echo "   /user/tokens/verify no aplica (token de cuenta); verificando por acceso a la zona…"
fi
R=$(api "$CF/zones?name=$DOMAIN"); need_ok "$R"
ZONE_ID=$(jq -r '.result[0].id // empty' <<<"$R")
[[ -n "$ZONE_ID" ]] || { echo "Zona no encontrada (¿el token tiene Zone:Read?)"; exit 1; }
echo "   zone_id=$ZONE_ID"

PHASE_RULESET_ID=""
PHASE_RULES_JSON="[]"

get_phase_ruleset() { # $1 phase; returns 1 if entrypoint missing
  local phase="$1" out
  out=$(api "$CF/zones/$ZONE_ID/rulesets/phases/$phase/entrypoint")
  if jq -e '.success == true' >/dev/null <<<"$out"; then
    PHASE_RULESET_ID=$(jq -r '.result.id' <<<"$out")
    PHASE_RULES_JSON=$(jq -c '.result.rules // []' <<<"$out")
    return 0
  fi
  PHASE_RULESET_ID=""
  PHASE_RULES_JSON="[]"
  return 1
}

create_phase_ruleset() { # $1 phase, $2 name, $3 rules JSON array
  local phase="$1" name="$2" rules="$3" out
  out=$(jq -n --arg name "$name" --arg phase "$phase" --argjson rules "$rules" \
    '{ name: $name, description: "Agent readiness discovery rules", kind: "zone", phase: $phase, rules: $rules }' \
    | api -X POST --data @- "$CF/zones/$ZONE_ID/rulesets")
  need_ok "$out"
  PHASE_RULESET_ID=$(jq -r '.result.id' <<<"$out")
  PHASE_RULES_JSON=$(jq -c '.result.rules // []' <<<"$out")
}

upsert_rule() { # $1 ruleset_id, $2 rule JSON
  local rid="$1" rule="$2" desc current out old_ids id
  desc=$(jq -r '.description' <<<"$rule")
  current=$(api "$CF/zones/$ZONE_ID/rulesets/$rid"); need_ok "$current"
  if jq -e --argjson rule "$rule" '
    [.result.rules[]? | select(
      (.description // "") == ($rule.description // "") and
      (.expression // "") == ($rule.expression // "") and
      (.action // "") == ($rule.action // "") and
      ((.action_parameters // {}) == ($rule.action_parameters // {}))
    )] | length > 0' >/dev/null <<<"$current"; then
    echo "   sin cambios: $desc"
    return 0
  fi
  mapfile -t old_ids < <(jq -r --arg d "$desc" \
    '.result.rules[]? | select((.description // "") == $d) | .id' <<<"$current")
  out=$(api -X POST --data "$rule" "$CF/zones/$ZONE_ID/rulesets/$rid/rules")
  need_ok "$out"
  echo "   creada: $desc"
  for id in "${old_ids[@]:-}"; do
    [[ -n "$id" ]] || continue
    out=$(api -X DELETE "$CF/zones/$ZONE_ID/rulesets/$rid/rules/$id")
    need_ok "$out"
    echo "   retirada anterior: $id"
  done
}

remove_phase_rules() { # $1 phase, $2 description prefix
  local phase="$1" prefix="$2" id out
  if ! get_phase_ruleset "$phase"; then
    echo "   $phase: sin entrypoint; nada que retirar"
    return 0
  fi
  mapfile -t old_ids < <(jq -r --arg p "$prefix" \
    '.[] | select((.description // "") | startswith($p)) | .id' <<<"$PHASE_RULES_JSON")
  if ((${#old_ids[@]} == 0)); then
    echo "   $phase: sin reglas $prefix"
    return 0
  fi
  for id in "${old_ids[@]}"; do
    out=$(api -X DELETE "$CF/zones/$ZONE_ID/rulesets/$PHASE_RULESET_ID/rules/$id")
    need_ok "$out"
    echo "   $phase: retirada $id"
  done
}

if [[ "$MODE" == "remove" ]]; then
  echo "3) Retirando reglas de agent readiness (solo descripciones 'Agent readiness:')…"
  remove_phase_rules http_request_transform "Agent readiness:"
  remove_phase_rules http_response_headers_transform "Agent readiness:"
  echo "Listo. Las reglas CSP y demás reglas existentes no se tocaron."
  exit 0
fi

echo "3) URL Rewrite: Markdown negotiation (http_request_transform)…"
RR_RULE=$(url_rewrite_rule)
if get_phase_ruleset http_request_transform; then
  upsert_rule "$PHASE_RULESET_ID" "$RR_RULE"
else
  echo "   creando entrypoint http_request_transform…"
  create_phase_ruleset "http_request_transform" "Agent readiness URL rewrite" "$(jq -n --argjson r "$RR_RULE" '[$r]')"
  echo "   creada: $URL_RULE_DESC"
fi

echo "4) Response Header Transform (http_response_headers_transform)…"
if get_phase_ruleset http_response_headers_transform; then
  RH_RID="$PHASE_RULESET_ID"
else
  echo "   creando entrypoint http_response_headers_transform…"
  initial=$(for fn in link_rule vary_rule md_type_rule ard_type_rule; do "$fn"; done | jq -s '.')
  create_phase_ruleset "http_response_headers_transform" "Agent readiness response headers" "$initial"
  RH_RID="$PHASE_RULESET_ID"
fi
for fn in link_rule vary_rule md_type_rule ard_type_rule; do
  upsert_rule "$RH_RID" "$("$fn")"
done

echo "5) Verificando (espera 10 s a la propagación)…"
sleep 10
FAIL=0
headers_for() { curl -sS -D - -o /dev/null "$@"; }

home_headers=$(headers_for "https://$DOMAIN/")
grep -qi '^link:.*rel="ai-catalog"' <<<"$home_headers" \
  || { echo "   / sin Link rel=\"ai-catalog\": FALLA"; FAIL=1; }
grep -qi '^link:.*rel="describedby"' <<<"$home_headers" \
  || { echo "   / sin Link rel=\"describedby\": FALLA"; FAIL=1; }
grep -qi '^vary:.*accept' <<<"$home_headers" \
  || { echo "   / sin Vary: Accept: FALLA"; FAIL=1; }

md_headers=$(headers_for -H "Accept: text/markdown" -H "Cache-Control: no-cache" "https://$DOMAIN/")
grep -qi '^content-type:.*text/markdown' <<<"$md_headers" \
  || { echo "   Markdown negotiation sin Content-Type text/markdown: FALLA"; FAIL=1; }
grep -qi '^vary:.*accept' <<<"$md_headers" \
  || { echo "   Markdown negotiation sin Vary: Accept: FALLA"; FAIL=1; }
md_body=$(curl -sS -H "Accept: text/markdown" -H "Cache-Control: no-cache" "https://$DOMAIN/")
[[ "$md_body" == ---* ]] || { echo "   Markdown negotiation no devuelve frontmatter: FALLA"; FAIL=1; }

en_headers=$(headers_for "https://$DOMAIN/en/")
grep -qi '^vary:.*accept' <<<"$en_headers" \
  || { echo "   /en/ sin Vary: Accept: FALLA"; FAIL=1; }

ard_headers=$(headers_for "https://$DOMAIN/.well-known/ai-catalog.json")
grep -qi '^content-type:.*application/ai-catalog+json' <<<"$ard_headers" \
  || { echo "   ai-catalog.json sin Content-Type application/ai-catalog+json: FALLA"; FAIL=1; }
grep -qi '^access-control-allow-origin: \*' <<<"$ard_headers" \
  || { echo "   ai-catalog.json sin Access-Control-Allow-Origin *: FALLA"; FAIL=1; }

if [[ $FAIL -eq 0 ]]; then
  echo "OK: reglas de agent readiness activas y verificadas."
else
  echo "FALLA: alguna regla no quedó activa; revisa el token/las reglas (o usa --remove para revertir)."
  exit 1
fi
