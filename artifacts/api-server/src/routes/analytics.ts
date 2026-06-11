import { Router } from "express";
import { db } from "@workspace/db";
import { predictionsTable } from "@workspace/db";
import { eq, desc, sql, count, avg } from "drizzle-orm";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/analytics/summary", requireAuth, async (req, res) => {
  const userId = req.user!.userId;

  const [summary] = await db
    .select({
      totalPredictions: count(),
      avgConfidence: avg(predictionsTable.confidence),
    })
    .from(predictionsTable)
    .where(eq(predictionsTable.userId, userId));

  const uniqueGesturesRows = await db
    .selectDistinct({ gesture: predictionsTable.gesture })
    .from(predictionsTable)
    .where(eq(predictionsTable.userId, userId));

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [todayRow] = await db
    .select({ count: count() })
    .from(predictionsTable)
    .where(sql`${predictionsTable.userId} = ${userId} AND ${predictionsTable.createdAt} >= ${today.toISOString()}`);

  res.json({
    totalPredictions: summary?.totalPredictions ?? 0,
    uniqueGestures: uniqueGesturesRows.length,
    avgConfidence: parseFloat((summary?.avgConfidence ?? 0).toString()) || 0,
    todayCount: todayRow?.count ?? 0,
    streakDays: 1,
  });
});

router.get("/analytics/top-gestures", requireAuth, async (req, res) => {
  const limit = parseInt(req.query["limit"] as string ?? "10", 10) || 10;
  const userId = req.user!.userId;

  const rows = await db
    .select({ gesture: predictionsTable.gesture, count: count() })
    .from(predictionsTable)
    .where(eq(predictionsTable.userId, userId))
    .groupBy(predictionsTable.gesture)
    .orderBy(desc(count()))
    .limit(limit);

  res.json(rows);
});

router.get("/analytics/daily", requireAuth, async (req, res) => {
  const userId = req.user!.userId;

  const rows = await db.execute(sql`
    SELECT
      DATE(created_at AT TIME ZONE 'UTC')::text AS date,
      COUNT(*)::int AS count
    FROM predictions
    WHERE user_id = ${userId}
      AND created_at >= NOW() - INTERVAL '30 days'
    GROUP BY DATE(created_at AT TIME ZONE 'UTC')
    ORDER BY date ASC
  `);

  res.json(rows.rows);
});

router.get("/analytics/confidence-trend", requireAuth, async (req, res) => {
  const userId = req.user!.userId;

  const rows = await db
    .select({ confidence: predictionsTable.confidence, gesture: predictionsTable.gesture })
    .from(predictionsTable)
    .where(eq(predictionsTable.userId, userId))
    .orderBy(desc(predictionsTable.createdAt))
    .limit(50);

  const result = rows.reverse().map((r, i) => ({
    index: i + 1,
    confidence: r.confidence,
    gesture: r.gesture,
  }));

  res.json(result);
});

export default router;
