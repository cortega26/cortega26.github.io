#!/usr/bin/env bash
# Puente temporal de Workers Routes para agent readiness en tooltician.com.
# Implementa Link en /, Vary: Accept, negociación Markdown (index.md) y el
# media type ARD de ai-catalog.json usando el Worker cloudflare/agent-edge.
# Usar solo si el token no tiene permisos de Transform Rules; cuando exista un
# token con Zone:Transform Rules:Edit, retirar este Worker y aplicar
# scripts/cloudflare-agent-readiness.sh.
#
#   ./scripts/cloudflare-agent-edge.sh --dry-run   # muestra el plan, sin red ni token
#   CF_API_TOKEN=... ./scripts/cloudflare-agent-edge.sh          # despliega Worker + rutas
#   CF_API_TOKEN=... ./scripts/cloudflare-agent-edge.sh --remove # retira rutas y Worker
#
# Token: Zone:Read, Workers Scripts:Edit, Workers Routes:Edit (o una sesión
# Wrangler OAuth equivalente). CLOUDFLARE_ACCOUNT_ID es opcional: se deduce de
# la zona si el token lo permite. Las rutas se crean con
# request_limit_fail_open=true y el Worker usa ctx.passThroughOnException().
set -euo pipefail

DOMAIN="tooltician.com"
WORKER_NAME="tooltician-agent-edge"
CF="https://api.cloudflare.com/client/v4"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WRANGLER_CONFIG="$ROOT/cloudflare/agent-edge/wrangler.toml"
MODE="apply"
case "${1:-}" in
  --dry-run) MODE="dry-run" ;;
  --remove) MODE="remove" ;;
  "") ;;
  *) echo "Uso: $0 [--dry-run|--remove]"; exit 1 ;;
esac

command -v jq >/dev/null || { echo "Falta jq (sudo apt install jq)"; exit 1; }
command -v curl >/dev/null || { echo "Falta curl"; exit 1; }

ROUTES=(
  "tooltician.com/.well-known/ai-catalog.json"
  "tooltician.com/"
  "tooltician.com/en/*"
  "tooltician.com/es/*"
  "tooltician.com/blog/*"
)

if [[ "$MODE" == "dry-run" ]]; then
  echo "== DRY RUN: no se llama a la API =="
  echo "Worker: $WORKER_NAME"
  echo "Config: $WRANGLER_CONFIG"
  echo "Rutas (request_limit_fail_open=true):"
  for pattern in "${ROUTES[@]}"; do echo "  - $pattern"; done
  echo "Requiere: npx (wrangler@4.142.0), token con Zone:Read + Workers Scripts:Edit + Workers Routes:Edit."
  echo "Rollback: CF_API_TOKEN=... $0 --remove"
  exit 0
fi

if [[ -z "${CF_API_TOKEN:-}" ]]; then
  if [[ -n "${CLOUDFLARE_API_TOKEN:-}" ]]; then
    CF_API_TOKEN="$CLOUDFLARE_API_TOKEN"
  else
    read -r -s -p "Cloudflare API token: " CF_API_TOKEN; echo
  fi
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
ACCOUNT_ID="${CLOUDFLARE_ACCOUNT_ID:-$(jq -r '.result[0].account.id // empty' <<<"$R")}"
[[ -n "$ACCOUNT_ID" ]] || { echo "Falta CLOUDFLARE_ACCOUNT_ID (cuenta no visible para el token)"; exit 1; }
echo "   zone_id=$ZONE_ID account_id=$ACCOUNT_ID"

if [[ "$MODE" == "remove" ]]; then
  echo "2) Retirando rutas del Worker $WORKER_NAME…"
  R=$(api "$CF/zones/$ZONE_ID/workers/routes"); need_ok "$R"
  mapfile -t route_ids < <(jq -r --arg s "$WORKER_NAME" '.result[]? | select(.script == $s) | .id' <<<"$R")
  if ((${#route_ids[@]} == 0)); then
    echo "   sin rutas del Worker"
  else
    for id in "${route_ids[@]}"; do
      out=$(api -X DELETE "$CF/zones/$ZONE_ID/workers/routes/$id"); need_ok "$out"
      echo "   retirada ruta $id"
    done
  fi
  echo "3) Eliminando script $WORKER_NAME…"
  out=$(api -X DELETE "$CF/accounts/$ACCOUNT_ID/workers/scripts/$WORKER_NAME")
  if jq -e '.success == true' >/dev/null <<<"$out"; then
    echo "   script eliminado"
  else
    echo "   aviso: no se pudo eliminar el script (puede no existir):"
    jq '.errors' <<<"$out"
  fi
  echo "Listo. Verifica los headers base con: curl -sSI https://$DOMAIN/"
  exit 0
fi

command -v npx >/dev/null || { echo "Falta npx (Node.js)"; exit 1; }
echo "2) Desplegando Worker $WORKER_NAME (wrangler@4.142.0)…"
(
  cd "$ROOT/cloudflare/agent-edge"
  CLOUDFLARE_API_TOKEN="$CF_API_TOKEN" \
  CLOUDFLARE_ACCOUNT_ID="$ACCOUNT_ID" \
    npx --yes wrangler@4.142.0 deploy --config "$WRANGLER_CONFIG"
)

echo "3) Creando/actualizando rutas con request_limit_fail_open=true…"
R=$(api "$CF/zones/$ZONE_ID/workers/routes"); need_ok "$R"
for pattern in "${ROUTES[@]}"; do
  existing=$(jq -c --arg p "$pattern" '[.result[]? | select(.pattern == $p)][0] // empty' <<<"$R")
  if [[ -n "$existing" ]]; then
    existing_script=$(jq -r '.script // ""' <<<"$existing")
    existing_open=$(jq -r '.request_limit_fail_open // false' <<<"$existing")
    if [[ "$existing_script" != "$WORKER_NAME" ]]; then
      echo "   ERROR: la ruta $pattern apunta a otro script ($existing_script); abortando"
      exit 1
    fi
    if [[ "$existing_open" == "true" ]]; then
      echo "   sin cambios: $pattern"
      continue
    fi
    route_id=$(jq -r '.id' <<<"$existing")
    out=$(api -X PUT --data "$(jq -n --arg p "$pattern" --arg s "$WORKER_NAME" \
      '{pattern: $p, script: $s, request_limit_fail_open: true}')" \
      "$CF/zones/$ZONE_ID/workers/routes/$route_id")
    need_ok "$out"
    echo "   actualizada (fail-open): $pattern"
  else
    out=$(api -X POST --data "$(jq -n --arg p "$pattern" --arg s "$WORKER_NAME" \
      '{pattern: $p, script: $s, request_limit_fail_open: true}')" \
      "$CF/zones/$ZONE_ID/workers/routes")
    need_ok "$out"
    echo "   creada: $pattern"
  fi
done

echo "4) Verificando headers y negociación (espera 5 s)…"
sleep 5
FAIL=0
headers_for() { curl -sS -D - -o /dev/null "$@"; }

home_headers=$(headers_for "https://$DOMAIN/")
grep -qi '^link:.*rel="ai-catalog"' <<<"$home_headers" || { echo "   / sin Link ai-catalog: FALLA"; FAIL=1; }
grep -qi '^vary:.*accept' <<<"$home_headers" || { echo "   / sin Vary: Accept: FALLA"; FAIL=1; }
grep -qi '^content-security-policy:' <<<"$home_headers" || { echo "   / sin CSP (regresión): FALLA"; FAIL=1; }
md_headers=$(headers_for -H "Accept: text/markdown" -H "Cache-Control: no-cache" "https://$DOMAIN/")
grep -qi '^content-type:.*text/markdown' <<<"$md_headers" || { echo "   / Markdown sin Content-Type: FALLA"; FAIL=1; }
grep -qi '^vary:.*accept' <<<"$md_headers" || { echo "   / Markdown sin Vary: Accept: FALLA"; FAIL=1; }
md_body=$(curl -sS -H "Accept: text/markdown" "https://$DOMAIN/")
[[ "$md_body" == ---* ]] || { echo "   / Markdown no devuelve frontmatter: FALLA"; FAIL=1; }
catalog_headers=$(headers_for "https://$DOMAIN/.well-known/ai-catalog.json")
grep -qi '^content-type:.*application/ai-catalog+json' <<<"$catalog_headers" || { echo "   ai-catalog sin media type ARD: FALLA"; FAIL=1; }
grep -qi '^content-security-policy:' <<<"$catalog_headers" || { echo "   ai-catalog sin CSP: FALLA"; FAIL=1; }
for path in /en/ /es/ /blog/; do
  page_headers=$(headers_for "https://$DOMAIN$path")
  grep -qi '^vary:.*accept' <<<"$page_headers" || { echo "   $path HTML sin Vary: Accept: FALLA"; FAIL=1; }
  grep -qi '^content-security-policy:' <<<"$page_headers" || { echo "   $path HTML sin CSP: FALLA"; FAIL=1; }
  page_md_headers=$(headers_for -H "Accept: text/markdown" "https://$DOMAIN$path")
  grep -qi '^content-type:.*text/markdown' <<<"$page_md_headers" || { echo "   $path Markdown sin Content-Type: FALLA"; FAIL=1; }
done

if [[ $FAIL -eq 0 ]]; then
  echo "OK: Worker y rutas activas, con CSP preservado y fail-open."
else
  echo "FALLA: algún check no pasó. Rollback inmediato: CF_API_TOKEN=... $0 --remove"
  exit 1
fi
