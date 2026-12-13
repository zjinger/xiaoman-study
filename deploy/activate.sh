#!/bin/bash
# 在树莓派切换已安装的版本。无参数时恢复 current，供开机启动使用。
set -euo pipefail
base="$HOME/apps/xiaoman-study"
cd "$base"
export PM2_HOME="$base/.pm2" NODE_ENV=production PORT=3100
export HOST="${HOST:-172.20.0.1}"
export PATH="$HOME/.nvm/versions/node/v24.15.0/bin:$PATH"
[[ $(node -p 'process.versions.node.split(".")[0]') == 24 ]]
exec 9>activate.lock
flock -n 9
old=$(readlink current || true)
target=${1:-${old#releases/}}
[[ "$target" =~ ^v[0-9]+\.[0-9]+\.[0-9]+-[0-9a-f]{12}$ ]]
[[ "$(node -p "require('./releases/$target/dist/version.json').id")" == "$target" ]]
[[ -x "releases/$target/node_modules/.bin/pm2" ]]
switch_to() {
  ln -sfn "$1" current.next && mv -Tf current.next current || return 1
  local pm="$base/current/node_modules/.bin/pm2"
  if "$pm" describe xiaoman-study >/dev/null 2>&1 9>&-; then
    "$pm" restart xiaoman-study --update-env 9>&- || return 1
  else
    "$pm" start "$base/current/server/start.ts" --name xiaoman-study --interpreter "$(command -v node)" --restart-delay 2000 9>&- || return 1
  fi
  for i in {1..20}; do
    if curl -fs --max-time 2 "http://$HOST:$PORT/study/api/health" | grep -q '"ok":true' &&
       curl -fs --max-time 2 "http://$HOST:$PORT/study/version.json" | cmp -s - current/dist/version.json; then
      return 0
    fi
    sleep 1
  done
  return 1
}
if ! switch_to "releases/$target"; then
  echo "启动失败 $target" >&2
  if [[ -n "$old" && "$old" != "releases/$target" ]]; then switch_to "$old"; fi
  exit 1
fi
printf '%s %s\n' "$(date -u +%FT%TZ)" "$target" >> deployments.log
