// apps/api/src/app.ts
import cookieParser from "cookie-parser";
import express from "express";
import helmet from "helmet";
import { env } from "./lib/env";
import { globalErrorHandler, notFound } from "./middleware/error-handler";

export const app = express();

// Trust the proxy so rate limiting sees the real client IP
app.set("trust proxy", env.TRUST_PROXY);

app.use(helmet());

// Module 2: the Better Auth handler must come before express.json()
// app.all("/api/v1/auth/*splat", toNodeHandler(auth));

app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
});

// Module 2: origin check and rate limit (middleware/security.ts)
// app.use("/api/v1", originCheck, apiRateLimit);

// Register module routes here
// app.use("/api/v1/me", meRoutes);
// app.use("/api/v1/products", shopRoutes);
// app.use("/api/v1/admin/products", adminProductRoutes);

// Keep these last
app.use(notFound);
app.use(globalErrorHandler);