#!/usr/bin/env bash
# ============================================================
# ARINIQ v9 · 원클릭 배포 스크립트
# 사용법: bash deploy.sh
# ============================================================

set -e

# Colors
G='\033[0;32m'; Y='\033[1;33m'; R='\033[0;31m'; C='\033[0;36m'; N='\033[0m'

echo -e "${C}"
cat << 'BANNER'
   ___    ____  _____ _   _ ___   ___
  / _ \  |  _ \|_ _| \ | |_ _| / _ \
 / /_\ \ | |_) || ||  \| || | | | | |
 |  _  | |  _ < | || |\  || | | |_| |
 |_| |_| |_| \_\___|_| \_|___(_)___/
                                     v9 Deploy Script
BANNER
echo -e "${N}"

# ── Step 1: 체크 ──
echo -e "${C}[1/6] 사전 요구사항 확인...${N}"
if ! command -v node &> /dev/null; then
  echo -e "${R}✗ Node.js가 설치되어 있지 않습니다.${N}"
  echo "  → https://nodejs.org/ 에서 설치 후 다시 실행하세요."
  exit 1
fi
echo -e "${G}✓ Node.js $(node -v)${N}"

if ! command -v netlify &> /dev/null; then
  echo -e "${Y}⚠ Netlify CLI 없음. 자동 설치합니다...${N}"
  npm install -g netlify-cli
fi
echo -e "${G}✓ Netlify CLI $(netlify --version | head -1)${N}"

# ── Step 2: 파일 검증 ──
echo -e "\n${C}[2/6] 프로젝트 파일 검증...${N}"
REQUIRED=("index.html" "css/style.css" "manifest.json" "sw.js" "netlify.toml"
          "js/config.js" "js/main.js" "js/firebase-integration.js")
MISSING=0
for f in "${REQUIRED[@]}"; do
  if [ -f "$f" ]; then
    echo -e "  ${G}✓${N} $f"
  else
    echo -e "  ${R}✗${N} $f (누락)"
    MISSING=$((MISSING + 1))
  fi
done
if [ $MISSING -gt 0 ]; then
  echo -e "${R}필수 파일 ${MISSING}개 누락. 배포 중단.${N}"
  exit 1
fi

# ── Step 3: JS 문법 체크 ──
echo -e "\n${C}[3/6] JavaScript 문법 검증...${N}"
JS_ERRORS=0
for f in js/*.js sw.js netlify/functions/*.js; do
  if [ -f "$f" ]; then
    if node --check "$f" 2>/dev/null; then
      echo -e "  ${G}✓${N} $f"
    else
      echo -e "  ${R}✗${N} $f"
      JS_ERRORS=$((JS_ERRORS + 1))
    fi
  fi
done
if [ $JS_ERRORS -gt 0 ]; then
  echo -e "${R}JS 오류 ${JS_ERRORS}개 발견. 배포 중단.${N}"
  exit 1
fi

# ── Step 4: Netlify 로그인 확인 ──
echo -e "\n${C}[4/6] Netlify 계정 확인...${N}"
if ! netlify status 2>/dev/null | grep -q "Logged in"; then
  echo -e "${Y}Netlify 로그인이 필요합니다. 브라우저가 열립니다...${N}"
  netlify login
fi
echo -e "${G}✓ Netlify 로그인 확인${N}"

# ── Step 5: 사이트 초기화 (최초 1회) ──
echo -e "\n${C}[5/6] Netlify 사이트 초기화...${N}"
if [ ! -f ".netlify/state.json" ]; then
  echo -e "${Y}처음 배포입니다. 사이트를 생성합니다...${N}"
  netlify init
else
  echo -e "${G}✓ 이미 초기화된 사이트 사용${N}"
fi

# ── Step 6: 배포 ──
echo -e "\n${C}[6/6] 프로덕션 배포 시작...${N}"
read -p "$(echo -e ${Y}프로덕션으로 배포하시겠습니까? [y/N]: ${N})" -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
  netlify deploy --prod
  echo -e "\n${G}🎉 배포 완료!${N}"
  echo -e "\n${C}다음 단계:${N}"
  echo "  1) Netlify Dashboard → Site Settings → Environment variables"
  echo "     - OPENAI_API_KEY = sk-xxx"
  echo "     - IAMPORT_KEY = xxx"
  echo "     - IAMPORT_SECRET = xxx"
  echo "  2) 배포된 사이트 → Gallery → Admin → 로그인(ariniq2026)"
  echo "  3) ⚙️ 설정 마법사로 Firebase/OpenAI 값 저장"
  echo "  4) 도메인 연결: Netlify → Domain settings → Add custom domain"
else
  echo -e "${Y}미리보기 배포만 실행합니다...${N}"
  netlify deploy
fi

echo -e "\n${G}완료 · DEPLOY.md 를 참고하여 후속 설정을 진행하세요.${N}"
