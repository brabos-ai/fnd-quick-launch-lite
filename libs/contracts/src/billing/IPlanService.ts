import { Plan } from '@fnd/domain';

export interface FeatureCheckResult {
  allowed: boolean;
  current?: number;
  limit?: number;
}

export interface ValidationResult {
  allowed: boolean;
  reason?: string;
}

export interface AccountUsage {
  accountsUsed: number;
  accountsLimit: number;
  usersUsed: number;
  usersLimit: number;
}

export interface IPlanService {
  canUseFeature(accountId: string, featureName: string): Promise<boolean>;
  checkLimit(accountId: string, limitName: string): Promise<FeatureCheckResult>;
  getAccountPlan(accountId: string): Promise<Plan>;
  getAccountUsage(accountId: string): Promise<AccountUsage>;
  validateUserAddition(accountId: string): Promise<ValidationResult>;
}
