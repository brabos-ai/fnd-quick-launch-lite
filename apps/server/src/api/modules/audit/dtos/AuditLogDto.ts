export interface CreateAuditLogDto {
  accountId?: string | null;
  userId?: string | null;
  eventName: string;
  eventType: 'domain' | 'integration';
  payload: object;
  occurredAt: Date;
}

export interface QueryAuditLogsDto {
  accountId?: string;
  userId?: string;
  eventName?: string;
  eventType?: 'domain' | 'integration';
  startDate?: Date;
  endDate?: Date;
  limit?: number;
  offset?: number;
}

export interface AuditLogResponseDto {
  id: string;
  accountId?: string | null;
  userId?: string | null;
  eventName: string;
  eventType: 'domain' | 'integration';
  payload: object;
  occurredAt: Date;
  createdAt: Date;
}
