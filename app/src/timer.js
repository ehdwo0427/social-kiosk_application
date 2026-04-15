/**
 * 서버 시간 동기화 카운트다운 타이머
 *
 * 태블릿 로컬 시계를 직접 쓰지 않고,
 * 서버 시간과의 offset을 계산해 모든 기기가 동일한 기준으로 동작합니다.
 */
export function createServerTimer(initialServerTime, { onTick, onEnd }) {
  let offset = initialServerTime - Date.now();
  let intervalId = null;
  let endServerTime = null;

  function getServerNow() {
    return Date.now() + offset;
  }

  function syncServerTime(newServerTime) {
    offset = newServerTime - Date.now();
  }

  // durationMs: 카운트다운할 총 시간 (밀리초)
  // startedAt: 세션이 시작된 서버 시간 (복원 시 사용)
  function start(durationMs, startedAt) {
    const origin = startedAt || getServerNow();
    endServerTime = origin + durationMs;

    intervalId = setInterval(() => {
      const remaining = endServerTime - getServerNow();
      if (remaining <= 0) {
        onTick(0);
        stop();
        if (onEnd) onEnd();
        return;
      }
      onTick(remaining);
    }, 200);

    // 즉시 한 번 호출
    const remaining = endServerTime - getServerNow();
    onTick(Math.max(0, remaining));
  }

  function stop() {
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  return { start, stop, syncServerTime, getServerNow };
}
