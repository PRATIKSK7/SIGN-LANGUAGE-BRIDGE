import { Router } from "express";
import { db } from "@workspace/db";
import { predictionsTable } from "@workspace/db";
import { eq, and, desc, count } from "drizzle-orm";
import { CreatePredictionBody, ListPredictionsQueryParams } from "@workspace/api-zod";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/predictions", requireAuth, async (req, res) => {
  const parsed = ListPredictionsQueryParams.safeParse(req.query);
  const limit = parsed.success ? (parsed.data.limit ?? 50) : 50;
  const offset = parsed.success ? (parsed.data.offset ?? 0) : 0;

  const userId = req.user!.userId;

  const rows = await db
    .select()
    .from(predictionsTable)
    .where(eq(predictionsTable.userId, userId))
    .orderBy(desc(predictionsTable.createdAt))
    .limit(limit)
    .offset(offset);

  const [totalRow] = await db
    .select({ total: count() })
    .from(predictionsTable)
    .where(eq(predictionsTable.userId, userId));

  res.json({ predictions: rows, total: totalRow?.total ?? 0 });
});

router.post("/predictions", requireAuth, async (req, res) => {
  const parsed = CreatePredictionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const userId = req.user!.userId;
  const [row] = await db
    .insert(predictionsTable)
    .values({ userId, ...parsed.data })
    .returning();

  res.status(201).json(row);
});

router.delete("/predictions/clear", requireAuth, async (req, res) => {
  await db.delete(predictionsTable).where(eq(predictionsTable.userId, req.user!.userId));
  res.status(204).end();
});

router.delete("/predictions/:id", requireAuth, async (req, res) => {
  const id = parseInt(req.params["id"] ?? "", 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [row] = await db
    .delete(predictionsTable)
    .where(and(eq(predictionsTable.id, id), eq(predictionsTable.userId, req.user!.userId)))
    .returning();

  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.status(204).end();
});

export default router;
