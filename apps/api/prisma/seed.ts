import { registerSchema } from "@shop/shared";
import { randomUUID } from "node:crypto";
import { auth } from "../src/lib/auth";
import { prisma } from "../src/lib/prisma";

async function seedAdmin() {
    const { name, email, password } = registerSchema.parse({
        name: "Super Admin",
        email: process.env.ADMIN_EMAIL?.toLowerCase(),
        password: process.env.ADMIN_PASSWORD,
    });

    if (await prisma.user.findUnique({ where: { email } })) {
        console.log("Admin already exists, skipped");
        return;
    }

    const id = randomUUID();
    const { password: hasher } = await auth.$context;

    await prisma.user.create({
        data: {
            id,
            name,
            email,
            emailVerified: true,
            role: "ADMIN",
            accounts: {
                create: { providerId: "credential", accountId: id, password: await hasher.hash(password) },
            },
        },
    });
    console.log(`Admin created: ${email}`);
}

seedAdmin()
    .catch((err) => {
        console.error(err);
        process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());