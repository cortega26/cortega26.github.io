#!/usr/bin/env bash
# DNS-AID + ARD DNS discovery opcional para tooltician.com.
# Publica:
#   _index._agents.tooltician.com  SVCB 1 tooltician.com. alpn="h2,h3"
#   _catalog._agents.tooltician.com TXT "url=https://tooltician.com/.well-known/ai-catalog.json"
# La API de Cloudflare rechaza el SvcParamKey no estándar well-known (error
# 9012); el catálogo se descubre por el TXT _catalog._agents, robots Agentmap,
# el <link rel="ai-catalog"> y /.well-known/ai-catalog.json.
# No publica registros _a2a/_mcp/_search porque el sitio no tiene agentes A2A,
# servidor MCP ni endpoint de búsqueda: serían señales falsas.
#
#   ./scripts/cloudflare-dns-aid.sh --dry-run   # muestra los registros (sin token ni red)
#   ./scripts/cloudflare-dns-aid.sh             # aplica (pide el token sin mostrarlo)
#   ./scripts/cloudflare-dns-aid.sh --remove    # retira solo registros con comment "Agent readiness:"
#
# Token: permisos "Zone > Zone > Read" y "Zone > DNS > Edit", limitado a tooltician.com.
# DNS-AID recomienda firmar con DNSSEC; este script no activa DNSSEC (decisión del operador).
# Ver docs/agent-readiness.md.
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

svcb_name="_index._agents.$DOMAIN"
catalog_txt_name="_catalog._agents.$DOMAIN"

svcb_body() {
  jq -n --arg name "$svcb_name" '{
    type: "SVCB",
    name: $name,
    ttl: 3600,
    comment: "Agent readiness: DNS-AID organizational index",
    data: {
      priority: 1,
      target: "tooltician.com.",
      value: "alpn=\"h2,h3\""
    }
  }'
}

catalog_txt_body() {
  jq -n --arg name "$catalog_txt_name" '{
    type: "TXT",
    name: $name,
    ttl: 3600,
    comment: "Agent readiness: ARD catalog discovery",
    content: "url=https://tooltician.com/.well-known/ai-catalog.json"
  }'
}

if [[ "$MODE" == "dry-run" ]]; then
  echo "== DRY RUN: no se llama a la API =="
  echo "-- DNS-AID organizational index (SVCB ServiceMode) --"
  svcb_body | jq .
  echo "-- ARD catalog discovery (TXT) --"
  catalog_txt_body | jq .
  echo "Aplicar con: CF_API_TOKEN=... $0"
  echo "Token: Zone:Read + DNS:Edit (limitado a $DOMAIN)."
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

list_records() { # $1 name, $2 type
  local out
  out=$(api "$CF/zones/$ZONE_ID/dns_records?type=$2&name=$1")
  need_ok "$out"
  jq -c '.result // []' <<<"$out"
}

matches_record() { # $1 desired body, $2 existing record JSON
  local want="$1" rec="$2" type
  type=$(jq -r '.type' <<<"$want")
  if [[ "$type" == "SVCB" ]]; then
    jq -e --argjson want "$want" '
      (.type == "SVCB") and
      ((.data.priority // -1) == $want.data.priority) and
      (((.data.target // "") | rtrimstr(".")) == ($want.data.target | rtrimstr("."))) and
      ((.data.value // "") == $want.data.value)
    ' >/dev/null <<<"$rec"
  else
    jq -e --argjson want "$want" --arg want_content "$(jq -r '.content' <<<"$want")" '
      (.type == "TXT") and
      (((.content // "") | gsub("^\"|\"$"; "")) == ($want_content | gsub("^\"|\"$"; "")))
    ' >/dev/null <<<"$rec"
  fi
}

upsert_record() { # $1 desired body JSON
  local want="$1" name type res count id out extra
  name=$(jq -r '.name' <<<"$want")
  type=$(jq -r '.type' <<<"$want")
  res=$(list_records "$name" "$type")
  count=$(jq 'length' <<<"$res")
  if [[ "$count" == "1" ]] && matches_record "$want" "$(jq -c '.[0]' <<<"$res")"; then
    echo "   sin cambios: $type $name"
    return 0
  fi
  if [[ "$count" == "0" ]]; then
    out=$(api -X POST --data "$want" "$CF/zones/$ZONE_ID/dns_records")
    need_ok "$out"
    echo "   creado: $type $name"
    return 0
  fi
  id=$(jq -r '.[0].id' <<<"$res")
  out=$(api -X PUT --data "$want" "$CF/zones/$ZONE_ID/dns_records/$id")
  need_ok "$out"
  echo "   actualizado: $type $name ($id)"
  # Retira duplicados previos solo si los creó este script.
  mapfile -t extras < <(jq -r '.[1:][]? | select((.comment // "") | startswith("Agent readiness:")) | .id' <<<"$res")
  for extra in "${extras[@]:-}"; do
    [[ -n "$extra" ]] || continue
    out=$(api -X DELETE "$CF/zones/$ZONE_ID/dns_records/$extra")
    need_ok "$out"
    echo "   retirado duplicado: $extra"
  done
}

if [[ "$MODE" == "remove" ]]; then
  echo "3) Retirando registros DNS-AID/ARD creados por este script…"
  for spec in "$svcb_name SVCB" "$catalog_txt_name TXT"; do
    name=${spec% *}
    type=${spec#* }
    res=$(list_records "$name" "$type")
    mapfile -t ids < <(jq -r '.[] | select((.comment // "") | startswith("Agent readiness:")) | .id' <<<"$res")
    if ((${#ids[@]} == 0)); then
      echo "   sin registros propios: $type $name"
      continue
    fi
    for id in "${ids[@]}"; do
      out=$(api -X DELETE "$CF/zones/$ZONE_ID/dns_records/$id")
      need_ok "$out"
      echo "   retirado: $type $name ($id)"
    done
  done
  exit 0
fi

echo "3) Publicando registros DNS (idempotente)…"
SVCB_BODY=$(svcb_body)
TXT_BODY=$(catalog_txt_body)
upsert_record "$SVCB_BODY"
upsert_record "$TXT_BODY"

echo "4) Verificando por DoH (espera 10 s)…"
sleep 10
FAIL=0
svcb_json=$(curl -sS -H 'Accept: application/dns-json' \
  "https://cloudflare-dns.com/dns-query?name=$svcb_name&type=SVCB&do=1")
jq -e '[.Answer[]? | select(.type == 64) | .data | select(test("alpn="))] | length > 0' >/dev/null <<<"$svcb_json" \
  || { echo "   DoH SVCB $svcb_name sin respuesta válida: FALLA"; FAIL=1; }
txt_json=$(curl -sS -H 'Accept: application/dns-json' \
  "https://cloudflare-dns.com/dns-query?name=$catalog_txt_name&type=TXT&do=1")
jq -e '[.Answer[]? | select(.type == 16) | .data | select(contains("url=https://tooltician.com/.well-known/ai-catalog.json"))] | length > 0' >/dev/null <<<"$txt_json" \
  || { echo "   DoH TXT $catalog_txt_name sin url del catálogo: FALLA"; FAIL=1; }

if [[ $FAIL -eq 0 ]]; then
  echo "OK: registros DNS-AID/ARD publicados y visibles por DoH."
else
  echo "FALLA: algún registro no se resolvió; revisa la zona o usa --remove para revertir."
  exit 1
fi
