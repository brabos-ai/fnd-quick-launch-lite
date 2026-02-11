export interface AuditLog {
  id: string;
  accountId?: string | null;
  userId?: string | null;
  eventName: string;
  eventType: 'domain' | 'integration';
  payload: object;
  occurredAt: Date;
  createdAt: Date;
}
