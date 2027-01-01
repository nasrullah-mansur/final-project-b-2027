import { Prisma } from "../../generated/prisma/client";

type AuditEntry = {
    actorId: string;
    action: string; // for example "price.update"
    entity: string; // for example "ProductVariant"
    entityId: string;
    before?: Prisma.InputJsonValue;
    after?: Prisma.InputJsonValue;
};

// Takes the transaction, so the change and its log are saved together or not at all
export async function writeAudit(tx: Prisma.TransactionClient, entry: AuditEntry) {
    await tx.auditLog.create({ data: entry });
}
