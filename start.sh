#!/usr/bin/env bash
# ARINIQ 로컬 실행 (macOS/Linux)
echo "🌿 ARINIQ 로컬 서버 시작..."
echo "브라우저에서 자동으로 열립니다."
echo ""

# 사용 가능한 포트 찾기
PORT=8000
while lsof -i :$PORT >/dev/null 2>&1; do
  PORT=$((PORT + 1))
done

URL="http://localhost:$PORT"
echo "📍 $URL"
echo "종료: Ctrl+C"
echo ""

# 브라우저 자동 열기 (2초 후)
(sleep 2 && (open "$URL" 2>/dev/null || xdg-open "$URL" 2>/dev/null || echo "브라우저에서 $URL 을 열어주세요")) &

python3 -m http.server $PORT
