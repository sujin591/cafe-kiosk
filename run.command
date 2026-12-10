#!/bin/bash
# 맥에서 더블클릭하면 카페 키오스크 연습 앱이 실행됩니다.
cd "$(dirname "$0")" || exit 1

# 프로젝트에 포함된 Node가 있으면 사용, 없으면 시스템 Node 사용
PROJECT_NODE="$(cd .. && pwd)/.tools/node-v22.14.0-darwin-arm64/bin"
if [ -x "$PROJECT_NODE/node" ]; then
  export PATH="$PROJECT_NODE:$PATH"
fi

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js를 찾을 수 없습니다. https://nodejs.org 에서 설치한 뒤 다시 실행해 주세요."
  read -n 1 -s -r -p "아무 키나 누르면 닫힙니다."
  exit 1
fi

(sleep 1 && open "http://127.0.0.1:3456/") &
node server.mjs
