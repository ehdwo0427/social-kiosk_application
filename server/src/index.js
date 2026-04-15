import "dotenv/config";
import express from "express";
import cors from "cors";
import { createServer } from "node:http";
import { setupWebSocket } from "./ws.js";
import sessionsRouter from "./routes/sessions.js";
import gamesRouter from "./routes/games.js";
import eventsRouter from "./routes/events.js";

const app = express();
const server = createServer(app);

app.use(cors());
app.use(express.json());

// 헬스체크
app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: Date.now() });
});

// 시간 동기화
app.get("/api/time", (_req, res) => {
  res.json({ serverTime: Date.now() });
});

// REST 라우터
app.use("/api/sessions", sessionsRouter);
app.use("/api/games", gamesRouter);
app.use("/api/events", eventsRouter);

// WebSocket
setupWebSocket(server);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Server listening on http://localhost:${PORT}`);
});
