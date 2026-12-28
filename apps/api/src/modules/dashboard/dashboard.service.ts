import { prisma } from "../../lib/prisma";

const WEEK_IN_MS = 7 * 24 * 60 * 60 * 1000;

export async function getSummary() {
    const weekAgo = new Date(Date.now() - WEEK_IN_MS);
    const [totalCustomers, newCustomers] = await Promise.all([
        prisma.user.count({ where: { role: "CUSTOMER" } }),
        prisma.user.count({ where: { role: "CUSTOMER", createdAt: { gte: weekAgo } } }),
    ]);
    return { totalCustomers, newCustomers };
}