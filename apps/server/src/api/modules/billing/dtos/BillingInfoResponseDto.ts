export interface PlanInfoDto {
  code: string;
  name: string;
  features: {
    limits: {
      accounts: number;
      users: number;
    };
    flags: Record<string, boolean>;
  };
}

export interface SubscriptionInfoDto {
  status: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
}

export interface UsageInfoDto {
  accountsUsed: number;
  accountsLimit: number;
  usersUsed: number;
  usersLimit: number;
}

export interface BillingInfoResponseDto {
  plan: PlanInfoDto;
  subscription: SubscriptionInfoDto | null;
  usage: UsageInfoDto;
}
