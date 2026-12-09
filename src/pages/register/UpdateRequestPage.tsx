import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft, Send } from 'lucide-react'
import { FormCard, SubmitSuccess, type Errors } from '@/components/forms/Wizard'
import { Button } from '@/components/ui/Button'
import { Checkbox, Field, Input, Textarea } from '@/components/ui/Form'
import { EmptyState, Notice, Skeleton } from '@/components/ui/Feedback'
import { useGateway } from '@/data/context'
import { useEstablishment, useProfessional } from '@/data/queries'
import { professionalName } from '@/domain/labels'
import { isHttpUrl, isValidEmail, isValidPhone, onlyDigits } from '@/lib/validators'

type Kind = 'profissional' | 'estabelecimento'

/** Campos que a equipe pode aplicar automaticamente ao aprovar (iguais aos do banco). */
const FIELDS: Record<Kind, { key: string; label: string; area?: boolean; kind?: 'phone' | 'email' | 'url' }[]> = {
  profissional: [
    { key: 'phone', label: 'Telefone', kind: 'phone' },
    { key: 'whatsapp', label: 'WhatsApp', kind: 'phone' },
    { key: 'email', label: 'E-mail público', kind: 'email' },
    { key: 'instagram', label: 'Instagram' },
    { key: 'website', label: 'Site', kind: 'url' },
    { key: 'booking_url', label: 'Link de agendamento', kind: 'url' },
    { key: 'bio', label: 'Apresentação', area: true },
    { key: 'experience', label: 'Experiência', area: true },
  ],
  estabelecimento: [
    { key: 'phone', label: 'Telefone', kind: 'phone' },
    { key: 'whatsapp', label: 'WhatsApp', kind: 'phone' },
    { key: 'email', label: 'E-mail', kind: 'email' },
    { key: 'instagram', label: 'Instagram' },
    { key: 'website', label: 'Site', kind: 'url' },
    { key: 'opening_hours', label: 'Horário de funcionamento' },
    { key: 'description', label: 'Descrição', area: true },
  ],
}

export function UpdateRequestPage() {
  const { tipo, id } = useParams()
  const kind: Kind | null = tipo === 'profissional' || tipo === 'estabelecimento' ? tipo : null
  const prof = useProfessional(kind === 'profissional' ? id : undefined)
  const est = useEstablishment(kind === 'estabelecimento' ? id : undefined)
  const entity = (kind === 'profissional' ? prof.data : est.data) as Record<string, unknown> | null | undefined
  const loading = kind === 'profissional' ? prof.isLoading : est.isLoading
  const gw = useGateway()

  const [values, setValues] = useState<Record<string, string>>({})
  const [message, setMessage] = useState('')
  const [req, setReq] = useState({ name: '', email: '', phone: '' })
  const [declare, setDeclare] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [sending, setSending] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)

  useEffect(() => {
    if (!entity || !kind) return
    const v: Record<string, string> = {}
    for (const f of FIELDS[kind]) v[f.key] = (entity[f.key] as string | null) ?? ''
    setValues(v)
  }, [entity, kind])

  if (!kind) return <div className="mx-auto max-w-2xl px-4 py-16"><EmptyState title="Endereço inválido." /></div>
  if (loading) return <div className="mx-auto max-w-3xl px-4 py-10"><Skeleton className="h-80" /></div>
  if (!entity) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <EmptyState title="Cadastro não encontrado ou não publicado.">Para cadastros ainda em análise, responda ao e-mail da equipe.</EmptyState>
      </div>
    )
  }
  const name = kind === 'profissional' ? professionalName(prof.data!) : est.data!.name
  const demo = entity.data_origin === 'demonstrativo'

  const changes = () => {
    const out: Record<string, string | null> = {}
    for (const f of FIELDS[kind]) {
      const before = ((entity[f.key] as string | null) ?? '').trim()
      const after = (values[f.key] ?? '').trim()
      if (before !== after) out[f.key] = f.kind === 'phone' ? onlyDigits(after) || null : after || null
    }
    return out
  }

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    const e: Errors = {}
    for (const f of FIELDS[kind]) {
      const v = (values[f.key] ?? '').trim()
      if (!v) continue
      if (f.kind === 'phone' && !isValidPhone(v)) e[f.key] = 'Use DDD + número.'
      if (f.kind === 'email' && !isValidEmail(v)) e[f.key] = 'E-mail inválido.'
      if (f.kind === 'url' && !isHttpUrl(v)) e[f.key] = 'Use um endereço completo (https://…).'
    }
    if (!Object.keys(changes()).length && !message.trim()) e.message = 'Altere algum campo ou descreva a mudança.'
    if (req.name.trim().length < 3) e.req_name = 'Informe seu nome.'
    if (!isValidEmail(req.email)) e.req_email = 'Informe um e-mail válido.'
    if (!declare) e.declare = 'Confirme a declaração.'
    setErrors(e)
    if (Object.keys(e).length) return
    setSending(true)
    setServerError(null)
    try {
      const rid = await gw.rpc<string>('pp_submit_change_request', {
        p_type: kind === 'profissional' ? 'atualizacao_profissional' : 'atualizacao_estabelecimento',
        p_entity_id: id,
        p_payload: { changes: changes(), message: message.trim() || null },
        p_name: req.name.trim(),
        p_email: req.email.trim(),
        p_phone: onlyDigits(req.phone) || null,
      })
      setDone(rid)
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Não foi possível enviar.')
    } finally {
      setSending(false)
    }
  }

  if (done) {
    return (
      <SubmitSuccess title="Solicitação recebida" protocol={done}>
        <p>A equipe vai conferir os dados antes de alterar o cadastro de <strong>{name}</strong>.</p>
        <p>O retorno vai para {req.email}.</p>
      </SubmitSuccess>
    )
  }

  return (
    <form onSubmit={submit} noValidate className="mx-auto w-full max-w-3xl space-y-6 px-4 pb-20 pt-8 sm:px-6">
      <div>
        <Link to={`/${kind}/${id}`} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-navy-500 hover:text-navy-900">
          <ArrowLeft className="size-4" /> Voltar ao perfil
        </Link>
        <h1 className="text-[26px] font-semibold leading-tight">Solicitar atualização</h1>
        <p className="mt-1 text-sm text-navy-400">{name}</p>
      </div>
      {demo ? <Notice tone="warning" title="Cadastro demonstrativo">Este perfil é fictício. A solicitação será registrada apenas para demonstrar o fluxo de análise.</Notice> : null}

      <FormCard title="Dados públicos" description="Altere o que mudou. Os campos aprovados são aplicados pela equipe; nada muda antes da conferência.">
        <div className="grid gap-5 sm:grid-cols-2">
          {FIELDS[kind].map((f) => (
            <Field key={f.key} label={f.label} error={errors[f.key]} className={f.area ? 'sm:col-span-2' : undefined}>
              {(fid, db, inv) =>
                f.area ? (
                  <Textarea id={fid} aria-describedby={db} aria-invalid={inv} value={values[f.key] ?? ''} maxLength={2000} onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))} />
                ) : (
                  <Input id={fid} aria-describedby={db} aria-invalid={inv} value={values[f.key] ?? ''} maxLength={300} onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))} />
                )
              }
            </Field>
          ))}
        </div>
        <Field label="Outras mudanças" error={errors.message} hint="Agenda, locais de atendimento, especialidades, endereço… Descreva aqui; a equipe confere e atualiza.">
          {(fid, db, inv) => <Textarea id={fid} aria-describedby={db} aria-invalid={inv} value={message} maxLength={2000} onChange={(e) => setMessage(e.target.value)} />}
        </Field>
      </FormCard>

      <FormCard title="Quem está pedindo" description="Usado só para a análise e o retorno.">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Seu nome" required error={errors.req_name}>
            {(fid, db, inv) => <Input id={fid} aria-describedby={db} aria-invalid={inv} value={req.name} onChange={(e) => setReq({ ...req, name: e.target.value })} autoComplete="name" />}
          </Field>
          <Field label="E-mail" required error={errors.req_email}>
            {(fid, db, inv) => <Input id={fid} aria-describedby={db} aria-invalid={inv} type="email" value={req.email} onChange={(e) => setReq({ ...req, email: e.target.value })} autoComplete="email" />}
          </Field>
        </div>
        <Field label="Telefone (opcional)">
          {(fid) => <Input id={fid} type="tel" value={req.phone} onChange={(e) => setReq({ ...req, phone: e.target.value })} />}
        </Field>
        <Checkbox label={kind === 'profissional' ? 'Sou o(a) profissional deste perfil ou tenho autorização para pedir a alteração.' : 'Sou responsável ou autorizado(a) pelo estabelecimento.'} checked={declare} onChange={(e) => setDeclare(e.target.checked)} />
        {errors.declare ? <p role="alert" className="text-xs font-medium text-danger">{errors.declare}</p> : null}
        {serverError ? <Notice tone="error" title="Não foi possível enviar">{serverError}</Notice> : null}
      </FormCard>
      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={sending} icon={<Send className="size-4" />}>{sending ? 'Enviando…' : 'Enviar solicitação'}</Button>
      </div>
    </form>
  )
}
