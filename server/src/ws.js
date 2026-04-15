import { WebSocketServer } from "ws";
import { URL } from "node:url";

// sessionId → Set<WebSocket>
const rooms = new Map();

export function setupWebSocket(server) {
  const wss = new WebSocketServer({ server });

  wss.on("connection", (ws, req) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const sessionId = url.searchParams.get("sessionId");

    if (!sessionId) {
      ws.close(4000, "sessionId required");
      return;
    }

    // 방에 추가
    if (!rooms.has(sessionId)) rooms.set(sessionId, new Set());
    rooms.get(sessionId).add(ws);

    // 연결 시 hello 메시지
    ws.send(JSON.stringify({ type: "hello", serverTime: Date.now() }));

    // 클라이언트 메시지 → 같은 세션 브로드캐스트
    ws.on("message", (raw) => {
      let data;
      try {
        data = JSON.parse(raw);
      } catch {
        return;
      }

      const payload = { ...data, serverTime: Date.now() };
      const peers = rooms.get(sessionId);
      if (!peers) return;

      const msg = JSON.stringify(payload);
      for (const peer of peers) {
        if (peer !== ws && peer.readyState === 1) {
          peer.send(msg);
        }
      }
    });

    ws.on("close", () => {
      const peers = rooms.get(sessionId);
      if (peers) {
        peers.delete(ws);
        if (peers.size === 0) rooms.delete(sessionId);
      }
    });
  });

  return wss;
}
