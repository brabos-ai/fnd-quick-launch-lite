// Auth types
export interface User {
  id: string
  email: string
  fullName: string
  accountId: string
  emailVerified: boolean
  role?: 'super-admin' | 'owner' | 'admin' | 'member'
}

export interface LoginDto {
  email: string
  password: string
}

export interface SignupDto {
  fullName: string
  email: string
  password: string
  inviteToken?: string
}

export interface AuthResponse {
  user: User
  accessToken: string
  refreshToken: string
}

// SignupResponse pode ou não ter tokens (depende se foi via convite)
export interface SignupResponse {
  message: string
  user: {
    id: string
    email: string
    fullName: string
  }
  // Tokens são retornados quando signup é via convite (login automático)
  accessToken?: string
  refreshToken?: string
}

export interface ForgotPasswordDto {
  email: string
}

export interface ResetPasswordDto {
  token: string
  password: string
}

export interface VerifyEmailDto {
  token: string
}

export interface ResendVerificationDto {
  email: string
}

export interface InviteUserDto {
  email: string
  role: 'admin' | 'member'
}

// Plan types
export interface Plan {
  id: string
  code: 'free' | 'pro' | 'enterprise'
  name: string
  description: string
  price: number
  interval: 'month' | 'year'
  features: string[]
}

export interface PlanPrice {
  id: string
  planId: string
  amount: number
  currency: string
  interval: 'month' | 'year'
  stripeId: string
}

// Billing Plan (from API)
export interface BillingPlanPrice {
  amount: number
  currency: string
  interval: string
}

export interface PlanLimits {
  accounts: number
  users: number
}

export interface PlanDisplayFeature {
  text: string
  icon?: string | null
  tooltip?: string | null
  highlight?: boolean
}

export interface PlanDisplay {
  badge?: 'popular' | 'new' | 'best-value' | null
  displayOrder: number
  highlighted: boolean
  ctaText: string
  ctaVariant: 'default' | 'outline' | 'secondary'
  comparisonLabel?: string | null
  displayFeatures: PlanDisplayFeature[]
}

export interface PlanFeatures {
  limits: PlanLimits
  flags: Record<string, boolean>
  display?: PlanDisplay
}

export interface BillingPlan {
  code: string
  name: string
  description: string
  price: BillingPlanPrice | null
  features: PlanFeatures
}

// Billing Info (account billing endpoint)
export interface BillingPlanInfo {
  code: string
  name: string
  features: PlanFeatures
}

export interface BillingSubscriptionInfo {
  status: 'active' | 'canceled' | 'past_due' | 'trialing'
  currentPeriodEnd: string
  cancelAtPeriodEnd: boolean
}

export interface BillingUsageInfo {
  accountsUsed: number
  accountsLimit: number
  usersUsed: number
  usersLimit: number
}

export interface BillingInfo {
  plan: BillingPlanInfo
  subscription: BillingSubscriptionInfo | null
  usage: BillingUsageInfo
}

// Subscription types
export interface Subscription {
  id: string
  accountId: string
  planId: string
  status: 'active' | 'canceled' | 'past_due'
  currentPeriodStart: string
  currentPeriodEnd: string
  cancelAtPeriodEnd: boolean
  plan?: Plan
}

export interface CreateCheckoutSessionDto {
  planId: string
  interval: 'month' | 'year'
}

export interface CheckoutSessionResponse {
  url: string
}

// Session types (browser sessions)
export interface Session {
  id: string
  userId: string
  device: string
  browser: string
  location: string
  ipAddress: string
  lastActive: string
  isCurrent: boolean
  createdAt: string
}

export interface RevokeSessionDto {
  sessionId: string
}

// Audit log types
export interface AuditLog {
  id: string
  accountId: string
  userId: string
  action: string
  entityType: string
  entityId: string
  metadata: Record<string, unknown>
  ipAddress: string
  createdAt: string
  user?: {
    id: string
    fullName: string
    email: string
  }
}

export interface AuditLogFilters {
  page?: number
  limit?: number
  startDate?: string
  endDate?: string
  action?: string
  entityType?: string
  userId?: string
}

// Re-export from @fnd/shared for pagination support
export type { PaginatedResponse, PaginationMeta, ApiResponse } from '@fnd/shared'

// Account Admin types
export type UserRole = 'owner' | 'admin' | 'member'
export type UserStatus = 'active' | 'inactive'
export type InviteStatus = 'pending' | 'accepted' | 'canceled' | 'expired'

export interface AccountUser {
  id: string
  fullName: string
  email: string
  role: UserRole
  status: UserStatus
  lastLoginAt: string | null
  createdAt: string
}

// Activity types (simplified audit log for recent activities)
export interface Activity {
  id: string
  action: string
  timestamp: string
  details: Record<string, unknown>
  userName?: string
  userEmail?: string
}

export interface AccountUserDetails extends AccountUser {
  sessions: Session[]
  recentActivities: Activity[]
}

export interface AccountInvite {
  id: string
  email: string
  role: UserRole
  status: InviteStatus
  expiresAt: string
  createdAt: string
}

export interface CreateInviteDto {
  email: string
  role: UserRole
}

export interface CreateInviteResponse {
  id: string
  email: string
  expiresAt: string
  inviteUrl: string
}

export interface UpdateUserRoleDto {
  role: UserRole
}

export interface UpdateUserStatusDto {
  status: UserStatus
}

export interface ListUsersFilters {
  role?: UserRole
  status?: UserStatus
  search?: string
}

export interface ListInvitesFilters {
  status?: InviteStatus
}

// Email Change types
export interface RequestEmailChangeRequest {
  newEmail: string
  currentPassword: string
}

export interface ConfirmEmailChangeRequest {
  token: string
}

// Error types
export type { DisplayType, ErrorResponse, AxiosErrorWithResponse } from './errors'
