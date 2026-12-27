import type { UpdateMeInput } from "@shop/shared";
import { ROLE_PERMISSIONS } from "../../lib/permissions";
import { prisma } from "../../lib/prisma";

const profileFields = {
    id: true,
    name: true,
    email: true,
    emailVerified: true,
    image: true,
    phoneNumber: true,
    role: true,
} as const;

export async function getProfile(userId: string) {
    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId }, select: profileFields });
    return { ...user, permissions: ROLE_PERMISSIONS[user.role] };
}

export async function updateProfile(userId: string, input: UpdateMeInput) {
    await prisma.user.update({ where: { id: userId }, data: input });
    return getProfile(userId);
}