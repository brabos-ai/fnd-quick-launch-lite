import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { Plan, PlanCode, PlanFeatures } from '@fnd/domain';
import { IPlanRepository, ISubscriptionRepository, Database } from '@fnd/database';
import { Kysely } from 'kysely';
import {
  IPlanService,
  FeatureCheckResult,
  ValidationResult,
  AccountUsage,
} from '@fnd/contracts';

@Injectable()
export class PlanService implements IPlanService {
  constructor(
    @Inject('IPlanRepository')
    private readonly planRepository: IPlanRepository,
    @Inject('ISubscriptionRepository')
    private readonly subscriptionRepository: ISubscriptionRepository,
    @Inject('DATABASE')
    private readonly db: Kysely<Database>,
  ) {}

  async canUseFeature(accountId: string, featureName: string): Promise<boolean> {
    const plan = await this.getAccountPlan(accountId);
    return plan.features.flags[featureName] === true;
  }

  async checkLimit(accountId: string, limitName: string): Promise<FeatureCheckResult> {
    const plan = await this.getAccountPlan(accountId);
    const limit = (plan.features.limits as any)[limitName];

    if (limit === undefined) {
      return { allowed: true };
    }

    return {
      allowed: true,
      limit,
    };
  }

  async getAccountPlan(accountId: string): Promise<Plan> {
    const subscription = await this.subscriptionRepository.findActiveByAccountId(accountId);

    if (subscription) {
      const result = await this.db
        .selectFrom('plan_prices as pp')
        .innerJoin('plans as p', 'p.id', 'pp.plan_id')
        .select([
          'p.id',
          'p.code',
          'p.name',
          'p.description',
          'p.features',
          'p.is_active',
          'p.stripe_product_id',
          'p.created_at',
          'p.updated_at',
        ])
        .where('pp.id', '=', subscription.planPriceId)
        .executeTakeFirst();

      if (!result) {
        throw new NotFoundException(`Plan not found for account subscription: ${subscription.id}`);
      }

      return {
        id: result.id,
        code: result.code as PlanCode,
        name: result.name,
        description: result.description || '',
        features: result.features as PlanFeatures,
        isActive: result.is_active,
        stripeProductId: result.stripe_product_id || null,
        createdAt: new Date(result.created_at),
        updatedAt: new Date(result.updated_at),
      };
    }

    const freePlan = await this.planRepository.findByCode(PlanCode.FREE);
    if (!freePlan) {
      throw new NotFoundException('FREE plan not found');
    }

    return freePlan;
  }

  async getAccountUsage(accountId: string): Promise<AccountUsage> {
    const plan = await this.getAccountPlan(accountId);
    const usersResult = await this.db
      .selectFrom('users')
      .select(({ fn }) => fn.countAll<number>().as('count'))
      .where('account_id', '=', accountId)
      .executeTakeFirstOrThrow();

    return {
      accountsUsed: 1,
      accountsLimit: plan.features.limits.accounts,
      usersUsed: Number(usersResult.count ?? 0),
      usersLimit: plan.features.limits.users,
    };
  }

  async validateUserAddition(accountId: string): Promise<ValidationResult> {
    const usage = await this.getAccountUsage(accountId);
    if (usage.usersLimit !== -1 && usage.usersUsed >= usage.usersLimit) {
      return {
        allowed: false,
        reason: `Voce atingiu o limite de ${usage.usersLimit} usuarios. Faca upgrade do plano.`,
      };
    }

    return { allowed: true };
  }
}
