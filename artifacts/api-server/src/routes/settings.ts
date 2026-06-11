import { Router } from "express";
import { db } from "@workspace/db";
import { userSettingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { UpdateSettingsBody } from "@workspace/api-zod";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/settings", requireAuth, async (req, res) => {
  const userId = req.user!.userId;

  let [settings] = await db
    .select()
    .from(userSettingsTable)
    .where(eq(userSettingsTable.userId, userId))
    .limit(1);

  if (!settings) {
    [settings] = await db.insert(userSettingsTable).values({ userId }).returning();
  }

  res.json(settings);
});

router.put("/settings", requireAuth, async (req, res) => {
  const parsed = UpdateSettingsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const userId = req.user!.userId;

  const [existing] = await db
    .select()
    .from(userSettingsTable)
    .where(eq(userSettingsTable.userId, userId))
    .limit(1);

  let settings;
  if (existing) {
    [settings] = await db
      .update(userSettingsTable)
      .set(parsed.data)
      .where(eq(userSettingsTable.userId, userId))
      .returning();
  } else {
    [settings] = await db
      .insert(userSettingsTable)
      .values({ userId, ...parsed.data })
      .returning();
  }

  res.json(settings);
});

export default router;
