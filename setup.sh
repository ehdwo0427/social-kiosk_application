#!/usr/bin/env bash
set -euo pipefail

echo "========================================="
echo "  Social Kiosk — 원샷 부트스트랩"
echo "========================================="

# 1. Node.js 버전 체크
if ! command -v node &>/dev/null; then
  echo "❌ Node.js가 설치되어 있지 않습니다."
  echo "   https://nodejs.org/ 에서 v20 이상을 설치해주세요."
  exit 1
fi

NODE_VER=$(node -v | sed 's/v//' | cut -d. -f1)
if [ "$NODE_VER" -lt 18 ]; then
  echo "❌ Node.js v18 이상이 필요합니다. 현재: $(node -v)"
  exit 1
fi
echo "✅ Node.js $(node -v) 확인"

# 2. Docker 체크
SKIP_DB=false
if ! command -v docker &>/dev/null; then
  echo "⚠️  Docker가 설치되어 있지 않습니다. DB 단계를 건너뜁니다."
  SKIP_DB=true
else
  echo "✅ Docker 확인"
fi

# 3. .env 파일 복사
if [ ! -f server/.env ]; then
  cp server/.env.example server/.env
  echo "✅ server/.env 생성 (server/.env.example 복사)"
else
  echo "⏭️  server/.env 이미 존재"
fi

if [ ! -f app/.env ]; then
  cp app/.env.example app/.env
  echo "✅ app/.env 생성 (app/.env.example 복사)"
else
  echo "⏭️  app/.env 이미 존재"
fi

# 5. server 의존성 설치
echo ""
echo "📦 server 의존성 설치..."
cd server && npm install && cd ..

# 6. app 의존성 설치
echo ""
echo "📦 app 의존성 설치..."
cd app && npm install && cd ..

# 7-9. Docker DB 설정
if [ "$SKIP_DB" = false ]; then
  echo ""
  echo "🐘 PostgreSQL 시작..."
  docker compose up -d postgres

  echo "⏳ Postgres 준비 대기 (최대 30초)..."
  SECONDS_WAITED=0
  until docker compose exec -T postgres pg_isready -U kiosk &>/dev/null; do
    sleep 1
    SECONDS_WAITED=$((SECONDS_WAITED + 1))
    if [ "$SECONDS_WAITED" -ge 30 ]; then
      echo "❌ Postgres가 30초 내에 준비되지 않았습니다."
      exit 1
    fi
  done
  echo "✅ Postgres 준비 완료 (${SECONDS_WAITED}초)"

  echo ""
  echo "🗄️  마이그레이션 실행..."
  cd server && npm run migrate && cd ..
else
  echo ""
  echo "⚠️  Docker 없이 진행합니다. DB를 수동으로 설정해주세요."
fi

echo ""
echo "========================================="
echo "  ✅ 설치 완료!"
echo "========================================="
echo ""
echo "다음 단계:"
echo "  터미널 1: cd server && npm run dev"
echo "  터미널 2: cd app && npm run dev"
echo ""
echo "  브라우저에서 http://localhost:5173 열기"
echo "========================================="
