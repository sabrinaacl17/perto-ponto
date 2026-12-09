import { useState, type FormEvent } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { UserPlus } from 'lucide-react'
import { useAuth } from '@/auth/AuthContext'
import { useData, useGateway } from '@/data/context'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Field, Input, Select } from '@/components/ui/Form'
import { Notice, Spinner } from '@/components/ui/Feedback'
import { useToast } from '@/components/ui/Toast'
import { formatDate } from '@/lib/format'
import { AdminHeader, ConfirmButton, Table, Td, Th, useAdminAction } from '../ui'

interface Profile {
  id: string
  email: string
  full_name: string
  role: 'admin' | 'moderador' | 'profissional' | 'estabelecimento' | 'anunciante'
  is_active: boolean
  created_at: string
}

const ROLE_LABEL: Record<Profile['role'], string> = {
  admin: 'Administradora', moderador: 'Moderadora', profissional: 'Profissional', estabelecimento: 'Estabelecimento', anunciante: 'Anunciante',
}

export function Team() {
  const gw = useGateway()
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const q = useQuery({ queryKey: ['admin', 'team'], queryFn: async () => (await gw.select<Profile>('profiles', { order: [{ col: 'full_name' }] })).rows })
  const toggle = useAdminAction((p: Profile) => gw.update('profiles', { id: p.id }, { is_active: !p.is_active }), 'Conta atualizada')

  return (
    <div>
      <AdminHeader title="Equipe" description="Contas com acesso ao painel. Administradoras criam contas e gerenciam acessos; moderadoras analisam e validam cadastros." />
      {q.isLoading ? <Spinner /> : (
        <Table head={<tr><Th>Nome</Th><Th>E-mail</Th><Th>Papel</Th><Th>Desde</Th><Th>Situação</Th>{isAdmin ? <Th><span className="sr-only">Ações</span></Th> : null}</tr>}>
          {(q.data ?? []).map((p) => (
            <tr key={p.id}>
              <Td className="font-medium">{p.full_name}{p.id === user?.id ? <span className="ml-1.5 text-xs font-normal text-navy-400">(você)</span> : null}</Td>
              <Td>{p.email}</Td>
              <Td>{ROLE_LABEL[p.role]}</Td>
              <Td className="text-navy-500">{formatDate(p.created_at)}</Td>
              <Td><Badge tone={p.is_active ? 'navy' : 'muted'}>{p.is_active ? 'Ativa' : 'Desativada'}</Badge></Td>
              {isAdmin ? (
                <Td className="text-right">
                  {p.id !== user?.id ? (
                    <ConfirmButton
                      variant={p.is_active ? 'danger' : 'outline'}
                      label={p.is_active ? 'Desativar' : 'Reativar'}
                      title={p.is_active ? 'Desativar conta?' : 'Reativar conta?'}
                      body={p.is_active ? `${p.full_name} perde o acesso ao painel imediatamente. O histórico de ações é mantido.` : `${p.full_name} volta a ter acesso ao painel.`}
                      confirmLabel={p.is_active ? 'Desativar' : 'Reativar'}
                      onConfirm={() => toggle.mutateAsync(p)}
                    />
                  ) : null}
                </Td>
              ) : null}
            </tr>
          ))}
        </Table>
      )}
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        {isAdmin ? <NewMember /> : null}
        <ChangePassword />
      </div>
    </div>
  )
}

function NewMember() {
  const { backend } = useData()
  const toast = useToast()
  const qc = useQueryClient()
  const [f, setF] = useState({ fullName: '', email: '', password: '', role: 'moderador' as 'admin' | 'moderador' })
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  if (backend.mode !== 'local') {
    return (
      <div className="rounded-2xl border border-line bg-white p-5">
        <h2 className="flex items-center gap-2 text-[15px] font-semibold"><UserPlus className="size-4 text-navy-400" /> Nova conta da equipe</h2>
        <p className="mt-3 text-sm leading-relaxed text-navy-600">
          Com o Supabase, convide a pessoa em Authentication → Users → Invite, no painel do Supabase. Depois defina o papel dela
          (moderador ou admin) na tabela profiles pelo SQL Editor. O passo a passo está em docs/implantacao.md.
        </p>
      </div>
    )
  }
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await backend.auth.createStaff(f)
      toast({ tone: 'success', title: 'Conta criada', body: 'Entregue a senha provisória por um canal seguro e peça para a pessoa trocá-la no primeiro acesso.' })
      setF({ fullName: '', email: '', password: '', role: 'moderador' })
      void qc.invalidateQueries({ queryKey: ['admin', 'team'] })
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }
  return (
    <form onSubmit={submit} className="rounded-2xl border border-line bg-white p-5" noValidate>
      <h2 className="flex items-center gap-2 text-[15px] font-semibold"><UserPlus className="size-4 text-navy-400" /> Nova conta da equipe</h2>
      <div className="mt-4 space-y-4">
        <Field label="Nome completo">{(id) => <Input id={id} value={f.fullName} onChange={(e) => setF({ ...f, fullName: e.target.value })} />}</Field>
        <Field label="E-mail">{(id) => <Input id={id} type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />}</Field>
        <Field label="Senha provisória" hint="Mínimo de 10 caracteres, com letras e números.">
          {(id, d) => <Input id={id} aria-describedby={d} type="password" autoComplete="new-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />}
        </Field>
        <Field label="Papel">
          {(id) => (
            <Select id={id} value={f.role} onChange={(e) => setF({ ...f, role: e.target.value as 'admin' | 'moderador' })}>
              <option value="moderador">Moderadora (analisa e valida)</option>
              <option value="admin">Administradora (acesso total)</option>
            </Select>
          )}
        </Field>
        {error ? <Notice tone="error">{error}</Notice> : null}
        <Button type="submit" loading={busy}>Criar conta</Button>
      </div>
    </form>
  )
}

function ChangePassword() {
  const { backend } = useData()
  const toast = useToast()
  const [f, setF] = useState({ current: '', next: '', confirm: '' })
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (f.next !== f.confirm) return setError('As senhas novas não conferem.')
    setBusy(true)
    setError(null)
    try {
      await backend.auth.changePassword(f.current, f.next)
      toast({ tone: 'success', title: 'Senha alterada' })
      setF({ current: '', next: '', confirm: '' })
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }
  return (
    <form onSubmit={submit} className="rounded-2xl border border-line bg-white p-5" noValidate>
      <h2 className="text-[15px] font-semibold">Trocar minha senha</h2>
      <div className="mt-4 space-y-4">
        <Field label="Senha atual">{(id) => <Input id={id} type="password" autoComplete="current-password" value={f.current} onChange={(e) => setF({ ...f, current: e.target.value })} />}</Field>
        <Field label="Nova senha" hint="Mínimo de 10 caracteres, com letras e números.">
          {(id, d) => <Input id={id} aria-describedby={d} type="password" autoComplete="new-password" value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} />}
        </Field>
        <Field label="Confirme a nova senha">{(id) => <Input id={id} type="password" autoComplete="new-password" value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} />}</Field>
        {error ? <Notice tone="error">{error}</Notice> : null}
        <Button type="submit" variant="outline" loading={busy}>Alterar senha</Button>
      </div>
    </form>
  )
}
