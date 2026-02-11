import * as React from 'react'
import { useSearchParams } from 'react-router-dom'
import { Activity, Plus, Search, Users as UsersIcon, CreditCard } from 'lucide-react'
import { AppShell } from '@/components/layout/app-shell'
import { PageHeader } from '@/components/layout/page-header'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { EmptyState } from '@/components/ui/empty-state'
import { UserTable } from '@/components/features/account-admin/user-table'
import { UserCard } from '@/components/features/account-admin/user-card'
import { UserDetailsSheet } from '@/components/features/account-admin/user-details-sheet'
import { InviteDialog } from '@/components/features/account-admin/invite-dialog'
import { PendingInvitesTable } from '@/components/features/account-admin/pending-invites-table'
import { InviteCard } from '@/components/features/account-admin/invite-card'
import { SessionsTable } from '@/components/features/sessions/sessions-table'
import { SessionCard } from '@/components/features/sessions/session-card'
import { ActivityLog } from '@/components/features/account-admin/activity-log'
import { useDebounce } from '@/hooks/use-debounce'
import {
  useAccountUsers,
  useAccountInvites,
  useResendInvite,
  useCancelInvite,
  useAccountSessions,
  useRevokeSession,
} from '@/hooks/use-account-admin'
import { usePlans, useCurrentBillingInfo, useCreateCheckout, useCreatePortal } from '@/hooks/use-billing'
import { useAuthStore } from '@/stores/auth-store'

const tabs = ['users', 'invites', 'sessions', 'audit', 'billing'] as const

type Tab = (typeof tabs)[number]

export default function ManagementPage() {
  const [params, setParams] = useSearchParams()
  const requestedTab = (params.get('tab') || 'users') as Tab
  const tab = tabs.includes(requestedTab) ? requestedTab : 'users'

  const onTabChange = (value: string) => {
    setParams({ tab: value })
  }

  return (
    <AppShell currentPath="/management" breadcrumb={["Gerenciamento"]}>
      <div className="space-y-6">
        <PageHeader title="Gerenciamento" description="Usuarios, convites, sessoes, auditoria e assinatura" />

        <Tabs value={tab} onValueChange={onTabChange}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="users">Usuarios</TabsTrigger>
            <TabsTrigger value="invites">Convites</TabsTrigger>
            <TabsTrigger value="sessions">Sessoes</TabsTrigger>
            <TabsTrigger value="audit">Auditoria</TabsTrigger>
            <TabsTrigger value="billing">Assinatura</TabsTrigger>
          </TabsList>

          <TabsContent value="users"><UsersTab /></TabsContent>
          <TabsContent value="invites"><InvitesTab /></TabsContent>
          <TabsContent value="sessions"><SessionsTab /></TabsContent>
          <TabsContent value="audit"><AuditTab /></TabsContent>
          <TabsContent value="billing"><BillingTab /></TabsContent>
        </Tabs>
      </div>
    </AppShell>
  )
}

function UsersTab() {
  const [searchTerm, setSearchTerm] = React.useState('')
  const [selectedUserId, setSelectedUserId] = React.useState<string | null>(null)
  const [inviteDialogOpen, setInviteDialogOpen] = React.useState(false)
  const user = useAuthStore((state) => state.user)
  const debouncedSearchTerm = useDebounce(searchTerm, 300)
  const { data: users, isLoading } = useAccountUsers({ search: debouncedSearchTerm })

  const filteredUsers = users || []

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Buscar usuarios..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-9 text-base" />
        </div>
        <Button onClick={() => setInviteDialogOpen(true)} className="gap-2"><Plus className="h-4 w-4" />Convidar</Button>
      </div>

      {!isLoading && filteredUsers.length === 0 ? (
        <EmptyState icon={UsersIcon} title="Nenhum usuario encontrado" description="Nao ha usuarios cadastrados" />
      ) : (
        <>
          <div className="hidden md:block">
            <UserTable users={filteredUsers} onUserClick={(userId) => setSelectedUserId(userId)} isLoading={isLoading} />
          </div>
          <div className="md:hidden space-y-3">
            {filteredUsers.map((u) => (
              <UserCard key={u.id} user={u} onClick={() => setSelectedUserId(u.id)} />
            ))}
          </div>
        </>
      )}

      <UserDetailsSheet userId={selectedUserId || ''} open={!!selectedUserId} onOpenChange={(open) => !open && setSelectedUserId(null)} />
      <InviteDialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen} currentUserRole={user?.role as any || 'member'} />
    </div>
  )
}

function InvitesTab() {
  const [inviteDialogOpen, setInviteDialogOpen] = React.useState(false)
  const user = useAuthStore((state) => state.user)
  const { data: invites, isLoading } = useAccountInvites({ status: 'pending' })
  const resendInvite = useResendInvite()
  const cancelInvite = useCancelInvite()

  return (
    <div className="space-y-4">
      <Button onClick={() => setInviteDialogOpen(true)} className="gap-2"><Plus className="h-4 w-4" />Convidar usuario</Button>

      {!isLoading && (!invites || invites.length === 0) ? (
        <EmptyState icon={UsersIcon} title="Nenhum convite pendente" description="Nao ha convites aguardando aceitacao" />
      ) : (
        <>
          <div className="hidden md:block">
            <PendingInvitesTable invites={invites || []} onResend={(id) => resendInvite.mutate(id)} onCancel={(id) => cancelInvite.mutate(id)} isLoading={isLoading} />
          </div>
          <div className="md:hidden space-y-3">
            {(invites || []).map((invite) => (
              <InviteCard key={invite.id} invite={invite} onResend={() => resendInvite.mutate(invite.id)} onCancel={() => cancelInvite.mutate(invite.id)} />
            ))}
          </div>
        </>
      )}

      <InviteDialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen} currentUserRole={user?.role as any || 'member'} />
    </div>
  )
}

function SessionsTab() {
  const { data: sessions, isLoading } = useAccountSessions()
  const revokeSession = useRevokeSession()

  return (
    <div className="space-y-4">
      {!isLoading && (!sessions || sessions.length === 0) ? (
        <EmptyState icon={Activity} title="Nenhuma sessao ativa" description="Nao ha sessoes ativas no momento" />
      ) : (
        <>
          <div className="hidden md:block">
            <SessionsTable sessions={sessions || []} onRevoke={(session) => revokeSession.mutate(session.id)} loading={isLoading || revokeSession.isPending} />
          </div>
          <div className="md:hidden space-y-4">
            {(sessions || []).map((session) => (
              <SessionCard key={session.id} session={session} onRevoke={(s) => revokeSession.mutate(s.id)} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function AuditTab() {
  return <ActivityLog />
}

function BillingTab() {
  const { data: plans, isLoading: plansLoading } = usePlans()
  const { data: billingInfo, isLoading: billingLoading } = useCurrentBillingInfo()
  const createCheckout = useCreateCheckout()
  const createPortal = useCreatePortal()

  const isLoading = plansLoading || billingLoading

  if (isLoading) {
    return <div className="text-sm text-muted-foreground">Carregando assinatura...</div>
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg border p-4">
        <div className="flex items-center gap-2 text-sm font-medium"><CreditCard className="h-4 w-4" />Plano atual</div>
        <div className="mt-2 text-lg font-semibold">{billingInfo?.plan?.name || 'Sem plano'}</div>
        <div className="mt-1 text-sm text-muted-foreground">Usuarios: {billingInfo?.usage?.usersUsed ?? 0}/{billingInfo?.usage?.usersLimit ?? 0}</div>
        <Button className="mt-3" variant="outline" onClick={() => createPortal.mutate()} disabled={createPortal.isPending}>Gerenciar assinatura</Button>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {(plans || []).map((plan) => (
          <div key={plan.code} className="rounded-lg border p-4">
            <div className="font-semibold">{plan.name}</div>
            <div className="text-sm text-muted-foreground">{plan.description}</div>
            <Button className="mt-3" onClick={() => createCheckout.mutate({ planCode: plan.code })} disabled={createCheckout.isPending}>Selecionar</Button>
          </div>
        ))}
      </div>
    </div>
  )
}
