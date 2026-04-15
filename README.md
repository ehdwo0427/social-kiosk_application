# Social Kiosk — 헬로피크닉

현장 모임/대여 서비스용 태블릿 키오스크 앱. 고객이 태블릿을 직접 조작해서 게임·진행 시나리오를 자체 실행합니다.

---

## 빠른 시작

```bash
git clone <REPO_URL>
cd social-kiosk
./setup.sh
```

설치 완료 후 터미널 2개를 열어주세요:

```bash
# 터미널 1 — 백엔드
cd server && npm run dev

# 터미널 2 — 프론트엔드
cd app && npm run dev
```

브라우저에서 http://localhost:5173 을 열면 게임 목록이 표시됩니다.

---

## Windows 사용자

- **Git Bash** 또는 **WSL** 환경에서 `./setup.sh` 실행
- PowerShell 수동 설치 시:
  1. `docker compose up -d postgres`
  2. `cd server && copy .env.example .env && npm install && npm run migrate`
  3. `cd app && copy .env.example .env && npm install`
  4. 각각 `npm run dev` 실행

---

## 폴더 구조

```
social-kiosk/
├── README.md
├── REPORT.md
├── setup.sh
├── docker-compose.yml
├── .gitignore
├── .env.example
│
├── app/                        # 프론트엔드 (Capacitor + Vite)
│   ├── package.json
│   ├── vite.config.js
│   ├── capacitor.config.json
│   ├── index.html
│   ├── .env.example
│   ├── .gitignore
│   └── src/
│       ├── main.js
│       ├── api.js
│       ├── timer.js
│       └── style.css
│
└── server/                     # 백엔드 (Node.js + Express)
    ├── package.json
    ├── Dockerfile
    ├── .env.example
    ├── .gitignore
    ├── src/
    │   ├── index.js
    │   ├── db.js
    │   ├── ws.js
    │   ├── migrate.js
    │   └── routes/
    │       ├── sessions.js
    │       ├── games.js
    │       └── events.js
    └── migrations/
        └── 001_init.sql
```

---

## 개발 명령어

| 위치 | 명령 | 용도 |
|---|---|---|
| `server/` | `npm run dev` | 백엔드 개발 서버 (Node `--watch`) |
| `server/` | `npm run migrate` | SQL 마이그레이션 실행 |
| `app/` | `npm run dev` | Vite 개발 서버 (http://localhost:5173) |
| `app/` | `npm run build` | 프로덕션 빌드 → `dist/` |
| `app/` | `npm run cap:init` | 안드로이드 플랫폼 최초 1회 추가 |
| `app/` | `npm run cap:android` | APK 빌드 + Android Studio 열기 |
| 루트 | `docker compose up -d` | Postgres 시작 |
| 루트 | `docker compose down` | Postgres 종료 |

---

## 환경변수

> **`.env` 파일은 절대 커밋하지 마세요!** `.gitignore`에서 제외됩니다.

- `app/.env.example` — 프론트엔드 환경변수 템플릿
- `server/.env.example` — 백엔드 환경변수 템플릿

Docker Compose의 기본 자격증명(`kiosk` / `kiosk_dev_only`)은 **로컬 개발 전용**입니다. 프로덕션에서는 반드시 환경변수로 오버라이드하세요.

---

## 안드로이드 APK 빌드

1. Android Studio 설치
2. `cd app && npm run cap:init` (최초 1회)
3. `npm run cap:android` → Android Studio에서 빌드/실행

---

## 참고

- 작업 내역 → [REPORT.md](./REPORT.md)
