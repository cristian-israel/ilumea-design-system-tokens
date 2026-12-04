#!/usr/bin/env bash
# Publica a versão atual (sem bump). OTP opcional se o token não tiver bypass 2FA.
# Uso: ./scripts/publish-current.sh
#   ou: ./scripts/publish-current.sh <otp>
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

OTP="${1:-${NPM_OTP:-}}"
OTP_ARGS=()
if [[ -n "$OTP" ]]; then
  OTP_ARGS=(--otp="$OTP")
fi

pnpm build

for filter in \
  @cristian-israel/ilumea_tokens \
  @cristian-israel/ilumea_ui \
  @cristian-israel/ilumea_app_kit
do
  echo "→ $filter"
  pnpm --filter "$filter" publish --access public --no-git-checks "${OTP_ARGS[@]}"
done

npm view @cristian-israel/ilumea_tokens version
npm view @cristian-israel/ilumea_ui version
npm view @cristian-israel/ilumea_app_kit version
