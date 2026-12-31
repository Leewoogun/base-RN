#!/bin/bash
# 라우트 타입을 새로 만든 뒤 네 가지 검사를 동시에 돌린다. 하나라도 실패하면 로그를 보여주고 1로 끝난다.
cd "$(dirname "$0")/../../../.." || exit 1
logs=$(mktemp -d)

# 라우트 파일을 추가하거나 옮기면 .expo/types가 옛 상태로 남아 타입 검사가 틀린다. CI와 같은 명령이다.
if ! npx expo customize tsconfig.json >"$logs/routes.log" 2>&1; then
  echo "실패  라우트 타입 생성"
  cat "$logs/routes.log"
  exit 1
fi

names=(typecheck lint format:check test)
pids=()
for name in "${names[@]}"; do
  npm run -s "$name" >"$logs/${name/:/-}.log" 2>&1 &
  pids+=($!)
done

failed=0
for i in "${!names[@]}"; do
  name=${names[$i]}
  if wait "${pids[$i]}"; then
    echo "통과  $name"
  else
    failed=1
    echo "실패  $name"
    tail -n 60 "$logs/${name/:/-}.log"
  fi
done
grep -hE '^Tests:|^# (pass|fail) ' "$logs/test.log" || { echo "실패  테스트 개수를 확인하지 못했습니다"; failed=1; }
echo "로그: $logs"
exit $failed
