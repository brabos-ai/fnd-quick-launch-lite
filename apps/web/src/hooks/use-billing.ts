import { useQuery, useMutation } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { BillingPlan, BillingInfo } from '@/types'
import { toast } from '@/lib/toast'

export function usePlans() {
  return useQuery({
    queryKey: ['billing', 'plans'],
    queryFn: async () => {
      const response = await api.get<BillingPlan[]>('/billing/plans')
      return response.data
    },
  })
}

export function useCurrentBillingInfo() {
  return useQuery({
    queryKey: ['billing', 'account'],
    queryFn: async () => {
      const response = await api.get<BillingInfo>('/billing/account')
      return response.data
    },
  })
}

export function useCreateCheckout() {
  return useMutation({
    mutationFn: async (data: { planCode: string }) => {
      const response = await api.post<{ checkoutUrl: string; sessionId: string }>('/billing/checkout', data)
      return response.data
    },
    onSuccess: (data) => {
      window.location.href = data.checkoutUrl
    },
    onError: () => {
      toast.error('Erro ao criar sessao de checkout')
    },
  })
}

export function useCreatePortal() {
  return useMutation({
    mutationFn: async () => {
      const response = await api.post<{ portalUrl: string }>('/billing/portal', {})
      return response.data
    },
    onSuccess: (data) => {
      window.location.href = data.portalUrl
    },
    onError: () => {
      toast.error('Erro ao abrir portal de gerenciamento')
    },
  })
}
