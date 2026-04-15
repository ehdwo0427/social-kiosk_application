import { Router } from "express";
import pool from "../db.js";

const router = Router();

// POST /api/events — 이벤트(로그) 기록
router.post("/", async (req, res) => {
  const { sessionId, type, payload = {} } = req.body;
  if (!sessionId || !type) {
    return res.status(400).json({ error: "sessionId and type are required" });
  }

  try {
    const { rows } = await pool.query(
      "INSERT INTO events (session_id, type, payload) VALUES ($1, $2, $3) RETURNING *",
      [sessionId, type, payload]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
