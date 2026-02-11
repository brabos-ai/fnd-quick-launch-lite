import { Injectable, NotFoundException, BadRequestException, ConflictException, Inject } from '@nestjs/common';
import {
  IAccountRepository,
  IPlanRepository,
  ISubscriptionRepository,
  IUserRepository,
} from '@fnd/database';
import { IStripeService, IConfigurationService, IAuthorizationService } from '@fnd/contracts';
import { Action, Resource } from '@fnd/domain';
import { PlanService } from './plan.service';
import {
  BillingInfoResponseDto,
  PlanResponseDto,
  CreateCheckoutDto,
  CreatePortalDto,
} from './dtos';

@Injectable()
export class BillingService {
  constructor(
    @Inject('IUserRepository')
    private readonly userRepository: IUserRepository,
    @Inject('IAccountRepository')
    private readonly accountRepository: IAccountRepository,
    @Inject('IPlanRepository')
    private readonly planRepository: IPlanRepository,
    @Inject('ISubscriptionRepository')
    private readonly subscriptionRepository: ISubscriptionRepository,
    @Inject('IStripeService')
    private readonly stripeService: IStripeService,
    @Inject('IAuthorizationService')
    private readonly authorizationService: IAuthorizationService,
    private readonly planService: PlanService,
    @Inject('IConfigurationService')
    private readonly configService: IConfigurationService,
  ) {}

  async createCheckoutSession(dto: CreateCheckoutDto, userId: string): Promise<{ checkoutUrl: string; sessionId: string }> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.authorizationService.require(user, Action.MANAGE, Resource.BILLING, {
      accountId: user.accountId,
    });

    const plan = await this.planRepository.findByCode(dto.planCode);
    if (!plan) {
      throw new BadRequestException('Plano nao encontrado');
    }

    const currentPlan = await this.planService.getAccountPlan(user.accountId);
    if (currentPlan.code === dto.planCode) {
      throw new ConflictException('Conta ja possui este plano');
    }

    const account = await this.accountRepository.findById(user.accountId);
    if (!account) {
      throw new NotFoundException('Account not found');
    }

    let customerId = account.stripeCustomerId;
    if (!customerId) {
      customerId = await this.stripeService.createCustomer(account.name, account.name);
      await this.accountRepository.update(user.accountId, { stripeCustomerId: customerId });
    }

    const priceId = 'price_xxx';
    const session = await this.stripeService.createCheckoutSession({
      customerId,
      priceId,
      accountId: user.accountId,
      successUrl: this.configService.getStripeSuccessUrl(),
      cancelUrl: this.configService.getStripeCancelUrl(),
    });

    return {
      checkoutUrl: session.url,
      sessionId: session.id,
    };
  }

  async createPortalSession(_dto: CreatePortalDto, userId: string): Promise<{ portalUrl: string }> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.authorizationService.require(user, Action.MANAGE, Resource.BILLING, {
      accountId: user.accountId,
    });

    const account = await this.accountRepository.findById(user.accountId);
    if (!account) {
      throw new NotFoundException('Account not found');
    }

    if (!account.stripeCustomerId) {
      throw new BadRequestException('Voce ainda nao possui assinaturas ativas');
    }

    const frontendUrl = this.configService.getFrontendUrl();
    const returnUrl = `${frontendUrl}/settings/billing`;
    const session = await this.stripeService.createPortalSession(account.stripeCustomerId, returnUrl);

    return {
      portalUrl: session.url,
    };
  }

  async getAccountBillingInfo(accountId: string, userId: string): Promise<BillingInfoResponseDto> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.accountId !== accountId) {
      throw new NotFoundException('Account not found');
    }

    await this.authorizationService.require(user, Action.READ, Resource.BILLING, {
      accountId,
    });

    const plan = await this.planService.getAccountPlan(accountId);
    const subscription = await this.subscriptionRepository.findActiveByAccountId(accountId);
    const accountUsage = await this.planService.getAccountUsage(accountId);

    return {
      plan: {
        code: plan.code,
        name: plan.name,
        features: plan.features,
      },
      subscription: subscription
        ? {
            status: subscription.status,
            currentPeriodEnd: subscription.currentPeriodEnd?.toISOString() || '',
            cancelAtPeriodEnd: !!subscription.canceledAt,
          }
        : null,
      usage: {
        accountsUsed: accountUsage.accountsUsed,
        accountsLimit: accountUsage.accountsLimit,
        usersUsed: accountUsage.usersUsed,
        usersLimit: accountUsage.usersLimit,
      },
    };
  }

  async getAvailablePlans(): Promise<PlanResponseDto[]> {
    const plans = await this.planRepository.findActiveWithCurrentPrices();

    return plans.map(plan => ({
      code: plan.code,
      name: plan.name,
      description: plan.description || '',
      price: plan.currentPrice ? {
        amount: plan.currentPrice.amount,
        currency: plan.currentPrice.currency,
        interval: plan.currentPrice.interval,
      } : null,
      features: plan.features,
    }));
  }
}
