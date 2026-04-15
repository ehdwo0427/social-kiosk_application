# REPORT — Social Kiosk 스캐폴딩 작업 보고

## 1. 작업 요약

스케줄링 요청서에 따라 Social Kiosk(헬로피크닉) 프로젝트의 전체 스캐폴딩을 수행했습니다.

| 분류 | 생성 파일 수 |
|---|---|
| 루트 설정 | 5개 (README, REPORT, setup.sh, docker-compose.yml, .gitignore, .env.example) |
| 서버 (server/) | 9개 |
| 프론트엔드 (app/) | 8개 |
| **합계** | **22개** |

---

## 2. 기술 스택 결정과 근거

| 레이어 | 선택 | 근거 |
|---|---|---|
| 프론트 셸 | Capacitor 6 | 기존 HTML 자산 재활용, WebView 기반 APK 생성 |
| 프론트 번들러 | Vite 5 | 빠른 HMR, `dist/` → Capacitor webDir 직결 |
| 프론트 코드 | 바닐라 JS + ES 모듈 | 기존 HTML MVP 이식성 유지, 프레임워크 도입 불필요 |
| 백엔드 | Node.js 20 + Express 4 | 생태계 풍부, 빠른 프로토타이핑 |
| DB | PostgreSQL 16 | JSONB로 게임 규칙 유연하게 저장 |
| 실시간 | ws 라이브러리 | 경량, Socket.IO 대비 오버헤드 최소 |
| 로컬 DB | Docker Compose | 설치 부담 제로, 환경 일관성 |
| 환경변수 | dotenv | 표준적 접근 |

---

## 3. 아키텍처 다이어그램

```
┌─────────────────────────────────────────────────┐
│                   태블릿 (WebView)                │
│  ┌──────────┐  ┌──────────┐  ┌───────────────┐  │
│  │ main.js  │  │  api.js  │  │   timer.js    │  │
│  │ (UI/UX)  │→ │ (REST)   │  │ (서버 동기화)  │  │
│  └──────────┘  └────┬─────┘  └───────┬───────┘  │
│                     │                │           │
│                     │ HTTP        WebSocket      │
└─────────────────────┼────────────────┼───────────┘
                      │                │
            ┌─────────▼────────────────▼──────────┐
            │         Express + ws Server          │
            │  ┌────────┐  ┌────────┐  ┌───────┐  │
            │  │ routes/ │  │ ws.js  │  │ db.js │  │
            │  │sessions │  │(방관리) │  │(Pool) │  │
            │  │ games   │  └────────┘  └───┬───┘  │
            │  │ events  │                  │      │
            │  └────────┘                   │      │
            └───────────────────────────────┼──────┘
                                            │
                                  ┌─────────▼─────────┐
                                  │  PostgreSQL 16     │
                                  │  games / sessions  │
                                  │  events (로그)      │
                                  └───────────────────┘
```

---

## 4. 시간 동기화 알고리즘

1. 세션 시작 시 `GET /api/time` → `serverTime` 수신
2. `offset = serverTime - Date.now()` 계산
3. 이후 모든 시간: `Date.now() + offset` 사용
4. WebSocket 메시지마다 `serverTime` 포함 → offset 재보정

이 방식으로 태블릿 A/B/C의 로컬 시계가 수 초 어긋나도 동일한 서버 기준으로 타이머가 동작합니다.

---

## 5. 보안 체크리스트 (공개 레포 기준)

- [x] `.gitignore`에서 `.env` 제외 확인
- [x] `.env.example`만 커밋 (실제 비밀값 없음)
- [x] Docker 자격증명은 로컬 개발 전용 (`kiosk_dev_only`)
- [ ] GitHub Secret Scanning 활성화 권장
- [ ] 과거 커밋에 비밀 섞이지 않았는지 확인 (최초 커밋이므로 해당 없음)

---

## 6. 광고 트래킹 연결 자리

마인드맵의 메타/유튜브/네이버클립/오픈채팅 유입 추적을 위해:

- URL 파라미터 `?src=meta`, `?src=youtube`, `?src=naverclip` 등으로 유입 경로 식별
- `main.js`에서 세션 시작 시 `postEvent`의 `payload.source`에 자동 기록
- `events` 테이블의 `payload` JSONB에 `source` 필드로 저장됨
- 예: `{ "type": "session_started", "payload": { "source": "meta" } }`

---

## 7. 다음 단계 우선순위

1. **관리자 웹 페이지** — 게임 CRUD (추가/수정/삭제/활성화)
2. **관리자 인증** — JWT 기반 로그인
3. **진행 시나리오 엔진** — `rules` JSONB → 순차/선택/병렬 분기 해석
4. **Capacitor Android 추가 + Lock Task Mode**
   - `app/android/app/src/main/java/.../MainActivity.java` → `startLockTask()`
   - `AndroidManifest.xml` → `android:lockTaskMode="if_whitelisted"`
   - ADB: `adb shell dpm set-device-owner com.gyeomsagyeomsarun.hellopicnic/.MainActivity`
5. **WebSocket 재접속** — 지수 백오프 (1s → 2s → 4s → ... 최대 30s)
6. **이벤트 분석 대시보드** — 세션별/게임별 통계
7. **프로덕션 배포** — Fly.io / Railway (서버) + Cloudflare Pages (프론트)

---

## 8. 생성된 파일 목록

| 파일 | 역할 |
|---|---|
| `README.md` | 프로젝트 소개, 빠른 시작 가이드 |
| `REPORT.md` | 작업 보고서 (이 파일) |
| `setup.sh` | 원샷 부트스트랩 스크립트 |
| `docker-compose.yml` | 로컬 PostgreSQL 컨테이너 |
| `.gitignore` | Git 추적 제외 규칙 |
| `.env.example` | 루트 레벨 환경변수 템플릿 |
| `app/package.json` | 프론트엔드 의존성 + 스크립트 |
| `app/vite.config.js` | Vite 번들러 설정 (프록시 포함) |
| `app/capacitor.config.json` | Capacitor 앱 설정 |
| `app/index.html` | 메인 HTML (키오스크 UI) |
| `app/.env.example` | 프론트엔드 환경변수 템플릿 |
| `app/.gitignore` | 프론트엔드 Git 제외 규칙 |
| `app/src/main.js` | UI 엔트리, 이벤트 바인딩 |
| `app/src/api.js` | REST 클라이언트 |
| `app/src/timer.js` | 서버 시간 동기화 타이머 |
| `app/src/style.css` | 다크 테마 스타일 |
| `server/package.json` | 백엔드 의존성 + 스크립트 |
| `server/Dockerfile` | 프로덕션 Docker 이미지 |
| `server/.env.example` | 백엔드 환경변수 템플릿 |
| `server/.gitignore` | 백엔드 Git 제외 규칙 |
| `server/src/index.js` | Express 엔트리포인트 |
| `server/src/db.js` | PostgreSQL 커넥션 풀 |
| `server/src/ws.js` | WebSocket 서버 (세션별 브로드캐스트) |
| `server/src/migrate.js` | SQL 마이그레이션 러너 |
| `server/src/routes/sessions.js` | 세션 API |
| `server/src/routes/games.js` | 게임 API |
| `server/src/routes/events.js` | 이벤트 로그 API |
| `server/migrations/001_init.sql` | 초기 스키마 + 샘플 데이터 |
