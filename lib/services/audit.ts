import dbConnect from "@/lib/mongodb";
import AuditLog from "@/lib/models/AuditLog";

export async function audit(
  userEmail: string,
  action: string,
  entity: string = "",
  entityId: string = "",
  detail: Record<string, unknown> = {}
): Promise<void> {
  await dbConnect();
  await AuditLog.create({
    user_email: userEmail,
    action,
    entity,
    entity_id: entityId,
    detail,
  });
}
