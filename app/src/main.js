import { getGames, createSession, postEvent, getServerTime } from "./api.js";
import { createServerTimer } from "./timer.js";
import { App } from "@capacitor/app";

const TOTAL_DURATION_MS = 40 * 60 * 1000; // 전체 40분
const WS_BASE = import.meta.env.VITE_WS_BASE || location.origin.replace(/^http/, "ws");

// DOM
const statusEl = document.getElementById("status");
const lobbyEl = document.getElementById("lobby");
const guideViewEl = document.getElementById("guide-view");
const sessionViewEl = document.getElementById("session-view");
const moveViewEl = document.getElementById("move-view");
const doneViewEl = document.getElementById("done-view");
const tabletListEl = document.getElementById("tablet-list");
const guideStartBtn = document.getElementById("guide-start-btn");
const guideBackBtn = document.getElementById("guide-back-btn");
const guideColorBadge = document.getElementById("guide-color-badge");
const restartBtn = document.getElementById("restart-btn");
const pipelinePreviewEl = document.getElementById("pipeline-preview");
const pipelineStepsEl = document.getElementById("pipeline-steps");
const totalTimerEl = document.getElementById("total-timer");
const stageNameEl = document.getElementById("stage-name");
const stageTimerEl = document.getElementById("stage-timer");
const missionCardEl = document.getElementById("mission-card");
const missionCounterEl = document.getElementById("mission-counter");
const missionTitleEl = document.getElementById("mission-title");
const missionDescEl = document.getElementById("mission-desc");
const nextMissionBtn = document.getElementById("next-mission");
const freeTalkEl = document.getElementById("free-talk");
const moveDoneBtn = document.getElementById("move-done-btn");
const moveColorCircle = document.getElementById("move-color-circle");
const moveLabel = document.getElementById("move-label");

// 태블릿 번호 → 색깔 매핑
const TABLETS = [
  { num: 1, name: "초록",  color: "#4CAF50" },
  { num: 2, name: "빨강",  color: "#FF4444" },
  { num: 3, name: "파랑",  color: "#2196F3" },
  { num: 4, name: "주황",  color: "#FF9800" },
  { num: 5, name: "보라",  color: "#9C27B0" },
  { num: 6, name: "분홍",  color: "#E91E63" },
  { num: 7, name: "남색",  color: "#3F51B5" },
  { num: 8, name: "노랑",  color: "#FFEB3B" },
];

// 상태
let ws = null;
let wsReconnectTimer = null;
let wsReconnectDelay = 1000;
let totalTimer = null;
let stageTimer = null;
let pipeline = [];
let stageIndex = 0;
let missionIndex = 0;
let shuffledItems = [];
let sessionId = null;
let sessionStartedAt = null;
let selectedTablet = null;
let isFreeTalk = false;
let timerWarningShown = { five: false, one: false };

// ── 유틸 ──
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function formatTime(ms) {
  if (ms <= 0) return "00:00";
  const totalSec = Math.ceil(ms / 1000);
  const min = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const sec = String(totalSec % 60).padStart(2, "0");
  return `${min}:${sec}`;
}

function formatDuration(seconds) {
  if (!seconds) return "";
  return `${Math.floor(seconds / 60)}분`;
}

function isLightColor(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 160;
}

// ── 알림음 (Web Audio API) ──
let audioCtx = null;
function getAudioCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

function playBeep(freq = 800, duration = 200, count = 1) {
  try {
    const ctx = getAudioCtx();
    let startTime = ctx.currentTime;
    for (let i = 0; i < count; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = freq;
      osc.type = "sine";
      gain.gain.setValueAtTime(0.3, startTime);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration / 1000);
      osc.start(startTime);
      osc.stop(startTime + duration / 1000);
      startTime += (duration + 100) / 1000;
    }
  } catch { /* 소리 재생 실패 무시 */ }
}

function playAlertSound() {
  playBeep(880, 300, 3);
}

function playStageChangeSound() {
  playBeep(660, 200, 2);
}

function playWarningSound() {
  playBeep(440, 400, 1);
}

// 진동
function vibrate(pattern) {
  try {
    if (navigator.vibrate) navigator.vibrate(pattern);
  } catch { /* 무시 */ }
}

// ── 뷰 전환 (애니메이션) ──
const ALL_VIEWS = [lobbyEl, guideViewEl, sessionViewEl, moveViewEl, doneViewEl];

function showView(target) {
  ALL_VIEWS.forEach(v => {
    if (v === target) {
      v.classList.remove("hidden");
      v.classList.add("view-enter");
      requestAnimationFrame(() => {
        v.classList.add("view-enter-active");
      });
      setTimeout(() => {
        v.classList.remove("view-enter", "view-enter-active");
      }, 350);
    } else {
      v.classList.add("hidden");
      v.classList.remove("view-enter", "view-enter-active");
    }
  });
}

// ── 태블릿 선택 ──
function renderTabletList() {
  tabletListEl.innerHTML = TABLETS.map((t) => `
    <button class="tablet-btn" data-num="${t.num}" data-name="${t.name}" data-color="${t.color}">
      <span class="tablet-color" style="background:${t.color}"></span>
      <span class="tablet-num">${t.num}번 태블릿</span>
      <span class="tablet-color-name">${t.name}</span>
    </button>
  `).join("");

  tabletListEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".tablet-btn");
    if (!btn) return;

    selectedTablet = {
      num: parseInt(btn.dataset.num),
      name: btn.dataset.name,
      color: btn.dataset.color,
    };

    guideColorBadge.textContent = `${selectedTablet.num}번 태블릿 · ${selectedTablet.name}`;
    guideColorBadge.style.background = selectedTablet.color;
    guideColorBadge.style.color = isLightColor(selectedTablet.color) ? "#0f1729" : "#fff";
    document.querySelector("header").style.borderBottomColor = selectedTablet.color;

    showView(guideViewEl);
  });
}

// ── 게임 로드 ──
async function loadPipeline() {
  pipeline = await getGames();
}

function renderPreview() {
  pipelinePreviewEl.innerHTML = pipeline.map((g, i) => `
    <div class="preview-step">
      <span class="preview-num">${i + 1}</span>
      <span class="preview-name">${g.name}</span>
      <span class="preview-dur">${formatDuration(g.rules.duration)}</span>
    </div>
  `).join("");
}

function renderPipelineSteps() {
  pipelineStepsEl.innerHTML = pipeline.map((g, i) => `
    <div class="pip-step ${i === stageIndex ? 'active' : ''} ${i < stageIndex ? 'done' : ''}">
      <span class="pip-num">${i + 1}</span>
      <span class="pip-name">${g.name}</span>
    </div>
  `).join("");
}

// ── WebSocket (자동 재연결) ──
function connectWS(sid) {
  if (ws) ws.close();
  if (wsReconnectTimer) { clearTimeout(wsReconnectTimer); wsReconnectTimer = null; }

  ws = new WebSocket(`${WS_BASE}/ws?sessionId=${sid}`);

  ws.addEventListener("open", () => {
    statusEl.textContent = "연결됨";
    statusEl.className = "status connected";
    wsReconnectDelay = 1000; // 성공 시 딜레이 초기화
  });

  ws.addEventListener("message", (e) => {
    try {
      const data = JSON.parse(e.data);
      if (data.serverTime) {
        if (totalTimer) totalTimer.syncServerTime(data.serverTime);
        if (stageTimer) stageTimer.syncServerTime(data.serverTime);
      }
    } catch { /* ignore */ }
  });

  ws.addEventListener("close", () => {
    statusEl.textContent = "재연결 중...";
    statusEl.className = "status disconnected";
    scheduleReconnect(sid);
  });

  ws.addEventListener("error", () => {
    statusEl.textContent = "연결 실패";
    statusEl.className = "status disconnected";
  });
}

function scheduleReconnect(sid) {
  if (!sessionId) return; // 세션 종료 후에는 재연결 안 함
  wsReconnectTimer = setTimeout(() => {
    connectWS(sid);
  }, wsReconnectDelay);
  wsReconnectDelay = Math.min(wsReconnectDelay * 2, 30000);
}

// ── 미션 표시 ──
function showMission() {
  const game = pipeline[stageIndex];
  if (!game) return;

  // 모든 미션 소진 → 프리토킹
  if (missionIndex >= shuffledItems.length) {
    missionCardEl.classList.add("hidden");
    nextMissionBtn.classList.add("hidden");
    freeTalkEl.classList.remove("hidden");
    isFreeTalk = true;
    saveState();
    return;
  }

  freeTalkEl.classList.add("hidden");
  isFreeTalk = false;

  const item = shuffledItems[missionIndex];
  missionCounterEl.textContent = `${missionIndex + 1} / ${shuffledItems.length}`;
  missionTitleEl.textContent = item.title;
  missionDescEl.textContent = item.desc;

  // 카드 전환 애니메이션
  missionCardEl.classList.remove("hidden");
  missionCardEl.classList.add("card-flip");
  requestAnimationFrame(() => {
    missionCardEl.classList.add("card-flip-active");
  });
  setTimeout(() => {
    missionCardEl.classList.remove("card-flip", "card-flip-active");
  }, 350);

  if (missionIndex >= shuffledItems.length - 1) {
    if (stageIndex >= pipeline.length - 1) {
      nextMissionBtn.textContent = "프리토킹으로";
    } else {
      nextMissionBtn.textContent = "다음 단계로";
    }
  } else {
    nextMissionBtn.textContent = "다음 미션";
  }
  nextMissionBtn.classList.remove("hidden");

  saveState();
}

// ── 단계 진입 ──
function enterStage(serverTime) {
  const game = pipeline[stageIndex];
  if (!game) {
    finishSession();
    return;
  }

  stageNameEl.textContent = game.name;
  renderPipelineSteps();

  shuffledItems = game.rules.items ? shuffle(game.rules.items) : [];
  missionIndex = 0;
  isFreeTalk = false;
  freeTalkEl.classList.add("hidden");

  if (stageTimer) stageTimer.stop();
  const stageDurationMs = game.rules.duration * 1000;
  stageTimer = createServerTimer(serverTime, {
    onTick: (remaining) => {
      stageTimerEl.textContent = formatTime(remaining);
      // 단계별 타이머 경고 색상
      if (remaining <= 60000) {
        stageTimerEl.classList.add("timer-critical");
        stageTimerEl.classList.remove("timer-warning");
      } else if (remaining <= 120000) {
        stageTimerEl.classList.add("timer-warning");
        stageTimerEl.classList.remove("timer-critical");
      } else {
        stageTimerEl.classList.remove("timer-warning", "timer-critical");
      }
    },
    onEnd: () => {
      playStageChangeSound();
      vibrate([100, 50, 100]);
      advanceStage();
    },
  });
  stageTimer.start(stageDurationMs);

  showMission();
  applyTeamColor();
  saveState();
}

function advanceStage() {
  stageIndex++;
  if (stageIndex >= pipeline.length) {
    finishSession();
    return;
  }
  const serverNow = totalTimer ? totalTimer.getServerNow() : Date.now();
  enterStage(serverNow);
}

// ── 전체 타이머 경고 체크 ──
function checkTotalTimerWarnings(remaining) {
  if (remaining <= 60000 && !timerWarningShown.one) {
    timerWarningShown.one = true;
    totalTimerEl.classList.add("timer-critical");
    totalTimerEl.classList.remove("timer-warning");
    playWarningSound();
    vibrate([200, 100, 200, 100, 200]);
  } else if (remaining <= 300000 && !timerWarningShown.five) {
    timerWarningShown.five = true;
    totalTimerEl.classList.add("timer-warning");
    playWarningSound();
    vibrate([200, 100, 200]);
  }
}

// ── 세션 시작 ──
async function startSession() {
  try {
    guideStartBtn.disabled = true;
    const { serverTime } = await getServerTime();
    const session = await createSession(`${selectedTablet.num}번(${selectedTablet.name}) — ${new Date().toLocaleTimeString("ko-KR")}`);
    sessionId = session.id;
    sessionStartedAt = serverTime;
    timerWarningShown = { five: false, one: false };

    await postEvent(sessionId, "session_started", {
      source: new URLSearchParams(location.search).get("src") || "direct",
      pipeline: pipeline.map(g => g.name),
      tablet: selectedTablet,
    });

    totalTimer = createServerTimer(serverTime, {
      onTick: (remaining) => {
        totalTimerEl.textContent = formatTime(remaining);
        checkTotalTimerWarnings(remaining);
      },
      onEnd: () => finishSession(),
    });
    totalTimer.start(TOTAL_DURATION_MS);

    statusEl.classList.remove("hidden");
    connectWS(sessionId);
    applyTeamColor();

    stageIndex = 0;
    enterStage(serverTime);

    showView(sessionViewEl);
  } catch (err) {
    alert(`세션 시작 실패: ${err.message}`);
  } finally {
    guideStartBtn.disabled = false;
  }
}

// ── 세션 종료 → 자리 이동 안내 ──
function finishSession() {
  if (totalTimer) { totalTimer.stop(); totalTimer = null; }
  if (stageTimer) { stageTimer.stop(); stageTimer = null; }
  if (ws) { ws.close(); ws = null; }
  if (wsReconnectTimer) { clearTimeout(wsReconnectTimer); wsReconnectTimer = null; }

  const currentSessionId = sessionId;
  sessionId = null; // 재연결 방지
  statusEl.classList.add("hidden");
  clearState();

  // 알림음 + 진동
  playAlertSound();
  vibrate([300, 150, 300, 150, 600]);

  // 타이머 스타일 초기화
  totalTimerEl.classList.remove("timer-warning", "timer-critical");
  stageTimerEl.classList.remove("timer-warning", "timer-critical");

  if (selectedTablet) {
    showMoveScreen();
  } else {
    showView(doneViewEl);
  }

  // 이벤트 로깅 (세션 ID가 있었다면)
  if (currentSessionId) {
    postEvent(currentSessionId, "session_ended", { tablet: selectedTablet }).catch(() => {});
  }
}

// ── 자리 이동 화면 ──
function showMoveScreen() {
  const nextNum = (selectedTablet.num % TABLETS.length) + 1;
  const nextTablet = TABLETS.find(t => t.num === nextNum);

  moveColorCircle.style.background = nextTablet.color;
  moveLabel.textContent = `${nextTablet.num}번 돗자리 (${nextTablet.name})`;
  moveLabel.style.color = nextTablet.color;

  showView(moveViewEl);
}

// ── 팀 색상 적용 ──
function applyTeamColor() {
  if (!selectedTablet) return;
  document.querySelector("header").style.borderBottomColor = selectedTablet.color;
  document.querySelectorAll(".mission-card").forEach(el => {
    el.style.borderColor = selectedTablet.color;
  });
}

// ── 상태 저장/복원 ──
function saveState() {
  sessionStorage.setItem("kiosk_session", JSON.stringify({
    sessionId,
    startedAt: sessionStartedAt,
    stageIndex,
    missionIndex,
    shuffledItems,
    tablet: selectedTablet,
    isFreeTalk,
  }));
}

function clearState() {
  sessionStorage.removeItem("kiosk_session");
}

async function restoreSession() {
  const raw = sessionStorage.getItem("kiosk_session");
  if (!raw) return false;

  try {
    const saved = JSON.parse(raw);
    if (!saved.sessionId || !saved.startedAt) return false;

    const { serverTime } = await getServerTime();
    const elapsed = serverTime - saved.startedAt;

    if (elapsed >= TOTAL_DURATION_MS) {
      clearState();
      return false;
    }

    sessionId = saved.sessionId;
    sessionStartedAt = saved.startedAt;
    stageIndex = saved.stageIndex || 0;
    selectedTablet = saved.tablet || null;
    isFreeTalk = saved.isFreeTalk || false;
    timerWarningShown = { five: false, one: false };
    applyTeamColor();

    totalTimer = createServerTimer(serverTime, {
      onTick: (remaining) => {
        totalTimerEl.textContent = formatTime(remaining);
        checkTotalTimerWarnings(remaining);
      },
      onEnd: () => finishSession(),
    });
    totalTimer.start(TOTAL_DURATION_MS, saved.startedAt);

    statusEl.classList.remove("hidden");
    connectWS(sessionId);

    // 현재 어느 단계에 있어야 하는지 계산
    let acc = 0;
    for (let i = 0; i < pipeline.length; i++) {
      acc += pipeline[i].rules.duration * 1000;
      if (elapsed < acc) {
        stageIndex = i;
        break;
      }
      if (i === pipeline.length - 1) {
        finishSession();
        return true;
      }
    }

    stageNameEl.textContent = pipeline[stageIndex].name;
    renderPipelineSteps();

    shuffledItems = saved.shuffledItems || [];
    missionIndex = saved.missionIndex || 0;

    // 단계 타이머 복원
    let stageStart = saved.startedAt;
    for (let i = 0; i < stageIndex; i++) {
      stageStart += pipeline[i].rules.duration * 1000;
    }
    const stageDurationMs = pipeline[stageIndex].rules.duration * 1000;
    const stageRemaining = stageDurationMs - (serverTime - stageStart);

    if (stageRemaining > 0) {
      stageTimer = createServerTimer(serverTime, {
        onTick: (remaining) => {
          stageTimerEl.textContent = formatTime(remaining);
          if (remaining <= 60000) {
            stageTimerEl.classList.add("timer-critical");
            stageTimerEl.classList.remove("timer-warning");
          } else if (remaining <= 120000) {
            stageTimerEl.classList.add("timer-warning");
            stageTimerEl.classList.remove("timer-critical");
          } else {
            stageTimerEl.classList.remove("timer-warning", "timer-critical");
          }
        },
        onEnd: () => {
          playStageChangeSound();
          vibrate([100, 50, 100]);
          advanceStage();
        },
      });
      stageTimer.start(stageRemaining);
    }

    if (isFreeTalk) {
      missionCardEl.classList.add("hidden");
      nextMissionBtn.classList.add("hidden");
      freeTalkEl.classList.remove("hidden");
    } else {
      showMission();
    }
    applyTeamColor();

    showView(sessionViewEl);
    return true;
  } catch {
    clearState();
    return false;
  }
}

// ── 이벤트 바인딩 ──
guideStartBtn.addEventListener("click", startSession);

guideBackBtn.addEventListener("click", () => {
  document.querySelector("header").style.borderBottomColor = "#00e5ff";
  showView(lobbyEl);
});

restartBtn.addEventListener("click", () => {
  selectedTablet = null;
  document.querySelector("header").style.borderBottomColor = "#00e5ff";
  showView(lobbyEl);
});

moveDoneBtn.addEventListener("click", () => {
  selectedTablet = null;
  document.querySelector("header").style.borderBottomColor = "#00e5ff";
  showView(lobbyEl);
});

nextMissionBtn.addEventListener("click", () => {
  if (missionIndex < shuffledItems.length - 1) {
    missionIndex++;
    showMission();
  } else if (stageIndex < pipeline.length - 1) {
    advanceStage();
  } else {
    // 마지막 단계 마지막 미션 → 프리토킹
    missionIndex = shuffledItems.length;
    showMission();
  }
});

// 사용자 인터랙션으로 AudioContext 활성화 (브라우저 정책 우회)
document.addEventListener("click", () => {
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
}, { once: true });

// ── 현재 활성 뷰 판별 ──
function getCurrentView() {
  for (const v of ALL_VIEWS) {
    if (!v.classList.contains("hidden")) return v;
  }
  return lobbyEl;
}

// ── 뒤로가기 버튼 제어 ──
// 로비에서만 앱 종료 가능, 나머지 화면에서는 이전 단계로 이동하거나 무시
App.addListener("backButton", ({ canGoBack }) => {
  const current = getCurrentView();

  if (current === lobbyEl) {
    // 로비에서만 앱 종료 허용
    App.exitApp();
  } else if (current === guideViewEl) {
    // 안내 → 로비로
    document.querySelector("header").style.borderBottomColor = "#00e5ff";
    showView(lobbyEl);
  } else if (current === moveViewEl || current === doneViewEl) {
    // 이동/완료 → 로비로
    selectedTablet = null;
    document.querySelector("header").style.borderBottomColor = "#00e5ff";
    showView(lobbyEl);
  }
  // sessionView에서는 뒤로가기 완전 무시 (게임 진행 중 이탈 방지)
});

// ── 초기화 ──
async function init() {
  renderTabletList();
  await loadPipeline();
  renderPreview();
  const restored = await restoreSession();
  if (!restored) {
    showView(lobbyEl);
  }
}

init();
