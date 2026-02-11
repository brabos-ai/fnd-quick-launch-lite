"use client"

import * as React from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { LoadingButton } from "@/components/ui/loading-button"
import { useCreateInvite } from "@/hooks/use-account-admin"
import type { UserRole } from "@/types"

const inviteSchema = z.object({
  email: z.string().email("Email invalido"),
  role: z.enum(['owner', 'admin', 'member']),
})

type InviteFormData = z.infer<typeof inviteSchema>

interface InviteDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentUserRole: UserRole
}

export function InviteDialog({ open, onOpenChange, currentUserRole }: InviteDialogProps) {
  const createInvite = useCreateInvite()

  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    formState: { errors },
  } = useForm<InviteFormData>({
    resolver: zodResolver(inviteSchema),
    defaultValues: {
      email: '',
      role: 'member',
    },
  })

  const roleValue = useWatch({ control, name: 'role' })

  const onSubmit = async (data: InviteFormData) => {
    try {
      await createInvite.mutateAsync(data)
      reset()
      onOpenChange(false)
    } catch (_error) {
    }
  }

  const allowedRoles: UserRole[] = currentUserRole === 'owner'
    ? ['owner', 'admin', 'member']
    : ['admin', 'member']

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Convidar Usuario</DialogTitle>
          <DialogDescription>Envie um convite por email para um novo usuario</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input id="email" type="email" placeholder="email@exemplo.com" {...register('email')} className="text-base" />
            {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="role">Permissao *</Label>
            <Select value={roleValue} onValueChange={(value: UserRole) => setValue('role', value)}>
              <SelectTrigger id="role">
                <SelectValue placeholder="Selecione..." />
              </SelectTrigger>
              <SelectContent>
                {allowedRoles.includes('owner') && <SelectItem value="owner">Proprietario</SelectItem>}
                {allowedRoles.includes('admin') && <SelectItem value="admin">Administrador</SelectItem>}
                <SelectItem value="member">Membro</SelectItem>
              </SelectContent>
            </Select>
            {errors.role && <p className="text-sm text-destructive">{errors.role.message}</p>}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <LoadingButton type="submit" loading={createInvite.isPending}>Enviar Convite</LoadingButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

InviteDialog.displayName = "InviteDialog"
