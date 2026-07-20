import { Router } from "express";
import { db } from "@workspace/db";
import { subscribersTable, insertSubscriberSchema } from "@workspace/db";
import { CreateSubscriberBody, CreateSubscriberResponse } from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const router = Router();

router.post("/", async (req, res) => {
  try {
    const { email } = CreateSubscriberBody.parse(req.body);

    // Upsert — silently succeed if already subscribed
    const existing = await db
      .select()
      .from(subscribersTable)
      .where(eq(subscribersTable.email, email.toLowerCase().trim()))
      .limit(1);

    if (existing.length > 0) {
      const result = CreateSubscriberResponse.parse({
        id: existing[0].id,
        email: existing[0].email,
        createdAt: existing[0].createdAt.toISOString(),
      });
      res.status(201).json(result);
      return;
    }

    const [inserted] = await db
      .insert(subscribersTable)
      .values(insertSubscriberSchema.parse({ email: email.toLowerCase().trim() }))
      .returning();

    const result = CreateSubscriberResponse.parse({
      id: inserted.id,
      email: inserted.email,
      createdAt: inserted.createdAt.toISOString(),
    });
    res.status(201).json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    res.status(400).json({ error: msg });
  }
});

export default router;
