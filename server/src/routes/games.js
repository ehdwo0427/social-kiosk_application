import { Router } from "express";
import pool from "../db.js";

const router = Router();

// GET /api/games — 활성 게임 목록
router.get("/", async (_req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT * FROM games WHERE enabled = TRUE ORDER BY sort_order, id"
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/games/:id — 단일 게임
router.get("/:id", async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT * FROM games WHERE id = $1", [
      req.params.id,
    ]);
    if (rows.length === 0) return res.status(404).json({ error: "Not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
