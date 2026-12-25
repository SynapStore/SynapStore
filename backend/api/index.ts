import type { Request, Response } from "express";
import express from "express";

/**
 * The MedLedger API needs a persistent Node.js process: Prisma uses a
 * PostgreSQL pool, BullMQ keeps a Redis connection, and a separate worker
 * drains the notification queue. Vercel serverless functions cannot host that
 * runtime safely, so this entrypoint refuses traffic instead of starting a
 * half-configured Express app.
 */
const app = express();

app.all("*", (_req: Request, res: Response) => {
  res.status(503).json({
    error: "api host required",
    message:
      "Host the MedLedger Express API on a persistent Node.js server with PostgreSQL and Redis. Do not run this API as a Vercel serverless function.",
  });
});

export default app;
