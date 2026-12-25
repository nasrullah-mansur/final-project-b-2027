// apps/api/src/server.ts
import "dotenv/config"; // Load env first so other files can read it
import { app } from "./app";
import { env } from "./lib/env";
import { prisma } from "./lib/prisma";

async function main() {
    // Do not start if the database is unreachable
    await prisma.$queryRaw`SELECT 1`;

    const server = app.listen(env.PORT, (error) => {
        if (error) throw error; // e.g. the port is already in use
        console.log(`API running at http://localhost:${env.PORT}`);
    });

    // Finish in-flight requests before exiting on restart or deploy
    const shutdown = (signal: string) => {
        console.log(`${signal} received, shutting down...`);
        server.close(async () => {
            await prisma.$disconnect();
            process.exit(0);
        });
        setTimeout(() => process.exit(1), 10_000).unref();
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
}

main().catch((err) => {
    console.error("Server failed to start:", err);
    process.exit(1);
});