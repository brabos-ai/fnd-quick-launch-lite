import { useSearchParams } from "react-router-dom"
import { SignupForm } from "@/components/features/auth/signup-form"
import { AuthLayout } from "@/components/layout/auth-layout"
import { useAuthConfig } from "@/hooks/use-auth-config"

export default function SignupPage() {
  const [searchParams] = useSearchParams()
  const inviteToken = searchParams.get("invite")
  const hasInviteToken = Boolean(inviteToken && inviteToken.trim() !== "")
  const { data: authConfig, isLoading } = useAuthConfig()

  if (!hasInviteToken && isLoading) {
    return (
      <AuthLayout title="Criar sua conta" description="Verificando disponibilidade do cadastro...">
        <p className="text-sm text-muted-foreground">Aguarde um instante.</p>
      </AuthLayout>
    )
  }

  if (!hasInviteToken && authConfig?.publicSignupEnabled === false) {
    return (
      <AuthLayout title="Cadastro indisponível" description={authConfig.signupDisabledMessage}>
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">O cadastro público está desativado no momento.</p>
          <a href="/login" className="inline-block text-sm text-primary hover:underline">
            Voltar para login
          </a>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Criar sua conta" description="Comece grátis, sem cartão de crédito">
      <SignupForm />
    </AuthLayout>
  )
}
