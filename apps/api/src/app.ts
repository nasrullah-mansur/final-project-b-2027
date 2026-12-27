
import cookieParser from "cookie-parser";
import express from "express";
import helmet from "helmet";
import { env } from "./lib/env";
import { globalErrorHandler, notFound } from "./middleware/error-handler";
import { checkOrigin, setClientIp } from "./middleware/security";

import { toNodeHandler } from "better-auth/node";
import { auth } from "./lib/auth";
import mainRouteGroup from "./route/route";

export const app = express();

// Trust the proxy so rate limiting sees the real client IP
app.set("trust proxy", env.TRUST_PROXY);
app.use(setClientIp);
app.use(checkOrigin);

app.use(helmet());

// Module 2: the Better Auth handler must come before express.json()
app.all("/api/v1/auth/*splat", toNodeHandler(auth));

app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

app.get("/api/v1/health", (_req, res) => {
    res.json({ ok: true });
});



// Module 2: origin check and rate limit (middleware/security.ts)
app.use("/api/v1", mainRouteGroup);




// Register module routes here
// app.use("/api/v1/me", meRoutes);
// app.use("/api/v1/products", shopRoutes);
// app.use("/api/v1/admin/products", adminProductRoutes);

// Keep these last
app.use(notFound);
app.use(globalErrorHandler);