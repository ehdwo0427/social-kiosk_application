import { Router } from "express";
import pool from "../db.js";

const router = Router();

// POST /api/sessions — 세션 생성
router.post("/", async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: "name is required" });

  try {
    const { rows } = await pool.query(
      "INSERT INTO sessions (name) VALUES ($1) RETURNING *",
      [name]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/sessions/:id — 세션 조회
router.get("/:id", async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT * FROM sessions WHERE id = $1", [
      req.params.id,
    ]);
    if (rows.length === 0) return res.status(404).json({ error: "Not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
