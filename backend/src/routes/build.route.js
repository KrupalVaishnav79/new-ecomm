import { Router } from "express";
import crypto from "crypto";
import { Build } from "../models/build.model.js";

const router = Router();

router.post("/save", async (req, res) => {
  try {
    const { parts, total } = req.body || {};
    if (!Array.isArray(parts) || parts.length === 0) {
      return res.status(400).json({ error: "At least one component is required" });
    }
    const shareCode = crypto.randomBytes(5).toString("hex");
    const doc = await Build.create({
      shareCode,
      parts: parts.map((p) => ({
        slot: String(p.slot || ""),
        productId: String(p.productId || ""),
        name: String(p.name || ""),
        price: Number(p.price) || 0,
        qty: Math.max(1, Number(p.qty) || 1),
      })),
      total: Number(total) || 0,
      createdByIp: req.ip || "",
    });
    res.status(201).json({ shareCode: doc.shareCode, build: doc });
  } catch (err) {
    res.status(500).json({ error: err.message || "Failed to save build" });
  }
});

router.get("/:shareCode", async (req, res) => {
  try {
    const doc = await Build.findOne({ shareCode: String(req.params.shareCode) }).lean();
    if (!doc) return res.status(404).json({ error: "Build not found" });
    res.json(doc);
  } catch (err) {
    res.status(500).json({ error: err.message || "Failed to fetch build" });
  }
});

export default router;
