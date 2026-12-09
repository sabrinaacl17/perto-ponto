import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ArrowLeft, ExternalLink, Pencil } from 'lucide-react'
import { useGateway, useReferenceData } from '@/data/context'
import type { CardCredential, CardSchedule, ProfessionalCard, ScheduleStatus, VerificationStatus } from '@/domain/types'
import {
  CATEGORY_LABEL, CREDENTIAL_LABEL, FREQUENCY_LABEL, SCHEDULE_STATUS_LABEL, VERIFICATION_LABEL, councilLine, professionalName,
} from '@/domain/labels'
import { Badge } from '@/components/ui/Badge'
import { Button, ButtonLink, ExternalButton } from '@/components/ui/Button'
import { Checkbox, Field, Input, Select, Textarea } from '@/components/ui/Form'
import { Notice, Spinner } from '@/components/ui/Feedback'
import { Sheet } from '@/components/ui/Sheet'
import { CFM_BUSCA_MEDICOS } from '@/lib/links'
import { WEEKDAYS, formatDate, formatDateTime, formatPhone, formatTime } from '@/lib/format'
import { OriginBadge, StatusBadge, useAdminAction } from '../ui'
import { diffKeys, useAdminProfessional, useAuditFor, useDeclaredMunicipalities, useStaffNames, useVerificationRecords } from '../data'
import { ProfessionalEditor } from './ProfessionalEditor'

type CheckResult = 'aprovado' | 'reprovado' | 'inconclusivo'
const METHODS: [string, string][] = [
  ['portal_cfm', 'Portal de busca do CFM'],
  ['portal_conselho', 'Portal do conselho profissional'],
  ['documento', 'Documento apresentado'],
  ['contato_conselho', 'Contato com o conselho'],
  ['revisao_administrativa', 'Revisão administrativa'],
]
const RESULT_LABEL: Record<CheckResult, string> = { aprovado: 'Conferido', reprovado: 'Divergente', inconclusivo: 'Inconclusivo' }
const CHECK_LABEL: Record<string, string> = {
  registro_conselho: 'Registro no conselho', rqe: 'RQE', documento: 'Documento', cnes: 'CNES', cnpj: 'CNPJ',
  endereco: 'Endereço', contato: 'Contato', agenda: 'Agenda',
}

export function ProfessionalAdmin() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isNew = id === 'novo'
  const q = useAdminProfessional(isNew ? undefined : id)
  const declared = useDeclaredMunicipalities(isNew ? undefined : id)
  const [editing, setEditing] = useState(false)

  if (isNew) {
    return (
      <div>
        <BackLink />
        <h1 className="mb-6 text-[22px] font-semibold">Novo profissional</h1>
        <ProfessionalEditor initial={null} declared={[]} onSaved={(nid) => navigate(`/admin/profissionais/${nid}`, { replace: true })} onCancel={() => navigate('/admin/profissionais')} />
      </div>
    )
  }
  if (q.isLoading || declared.isLoading) return <div className="grid place-items-center py-24"><Spinner /></div>
  if (q.isError) return <Notice tone="error">{(q.error as Error).message}</Notice>
  const p = q.data
  if (!p) return <div><BackLink /><Notice tone="warning">Profissional não encontrado.</Notice></div>

  if (editing) {
    return (
      <div>
        <button type="button" onClick={() => setEditing(false)} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-navy-500 hover:text-navy-900">
          <ArrowLeft className="size-4" /> Voltar à ficha
        </button>
        <h1 className="mb-6 text-[22px] font-semibold">Editar {professionalName(p)}</h1>
        <ProfessionalEditor initial={p} declared={declared.data ?? []} onSaved={() => setEditing(false)} onCancel={() => setEditing(false)} />
      </div>
    )
  }

  return (
    <div>
      <BackLink />
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap gap-1.5">
            <OriginBadge origin={p.data_origin} />
            <StatusBadge status={p.verification_status} />
            {p.is_published ? <Badge tone="solid">Publicado</Badge> : <Badge tone="outline">Não publicado</Badge>}
            {p.plan === 'ampliado' ? <Badge tone="outline">Perfil ampliado</Badge> : null}
          </div>
          <h1 className="text-[22px] font-semibold leading-tight">{professionalName(p)}</h1>
          <p className="mt-1 text-sm text-navy-500">{CATEGORY_LABEL[p.category]} · {councilLine(p) ?? 'sem registro informado'}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {p.is_published ? (
            <ButtonLink to={`/profissional/${p.id}`} variant="outline" icon={<ExternalLink className="size-4" />} target="_blank">Página pública</ButtonLink>
          ) : null}
          <Button variant="outline" icon={<Pencil className="size-4" />} onClick={() => setEditing(true)}>Editar dados</Button>
        </div>
      </header>

      <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
        <div className="space-y-5">
          <RegistryCard p={p} />
          <CredentialsCard p={p} />
          <SchedulesCard p={p} />
          <Summary p={p} />
        </div>
        <div className="space-y-5">
          <StatusCard p={p} />
          <HistoryCard p={p} />
        </div>
      </div>
    </div>
  )
}

function BackLink() {
  return (
    <Link to="/admin/profissionais" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-navy-500 hover:text-navy-900">
      <ArrowLeft className="size-4" /> Profissionais
    </Link>
  )
}

function Card({ title, description, children, actions }: { title: string; description?: ReactNode; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-4 sm:p-5">
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold">{title}</h2>
          {description ? <p className="mt-0.5 text-xs leading-relaxed text-navy-400">{description}</p> : null}
        </div>
        {actions}
      </header>
      {children}
    </section>
  )
}

function StatusCard({ p }: { p: ProfessionalCard }) {
  const gw = useGateway()
  const [status, setStatus] = useState<VerificationStatus>(p.verification_status)
  const [publish, setPublish] = useState(p.is_published)
  const [notes, setNotes] = useState('')
  const save = useAdminAction(
    () => gw.rpc('pp_set_professional_status', { p_id: p.id, p_status: status, p_publish: publish, p_notes: notes.trim() || null }),
    'Situação atualizada',
  )
  const changed = status !== p.verification_status || publish !== p.is_published
  return (
    <Card title="Situação e publicação" description="Só profissionais validados podem ser publicados. Pagamento ou plano nunca interferem aqui.">
      <div className="space-y-4">
        <Field label="Situação do cadastro">
          {(id) => (
            <Select id={id} value={status} onChange={(e) => { const v = e.target.value as VerificationStatus; setStatus(v); if (v !== 'validado') setPublish(false) }}>
              {Object.entries(VERIFICATION_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
          )}
        </Field>
        <Checkbox label="Publicar no site" hint={status !== 'validado' ? 'Disponível apenas para cadastros validados.' : undefined} disabled={status !== 'validado'} checked={publish} onChange={(e) => setPublish(e.target.checked)} />
        <Field label="Motivo / observação" hint="Registrado no histórico.">
          {(id, d) => <Textarea id={id} aria-describedby={d} className="min-h-16" maxLength={300} value={notes} onChange={(e) => setNotes(e.target.value)} />}
        </Field>
        <Button className="w-full" disabled={!changed} loading={save.isPending} onClick={() => save.mutate(undefined, { onSuccess: () => setNotes('') })}>Salvar situação</Button>
        <p className="text-xs text-navy-400">Última revisão: {p.last_reviewed_at ? formatDateTime(p.last_reviewed_at) : 'nunca'}</p>
      </div>
    </Card>
  )
}

function VerifyForm({ onSubmit, busy, defaultMethod }: { onSubmit: (r: CheckResult, method: string, notes: string) => void; busy: boolean; defaultMethod: string }) {
  const [method, setMethod] = useState(defaultMethod)
  const [notes, setNotes] = useState('')
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-[220px_1fr]">
        <Field label="Como foi conferido">
          {(id) => <Select id={id} value={method} onChange={(e) => setMethod(e.target.value)}>{METHODS.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>}
        </Field>
        <Field label="Observação">
          {(id) => <Input id={id} maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ex.: situação ativa no portal em 08/12/2026" />}
        </Field>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" disabled={busy} onClick={() => onSubmit('aprovado', method, notes)}>Conferido</Button>
        <Button size="sm" variant="outline" disabled={busy} onClick={() => onSubmit('inconclusivo', method, notes)}>Inconclusivo</Button>
        <Button size="sm" variant="danger" disabled={busy} onClick={() => onSubmit('reprovado', method, notes)}>Divergente</Button>
      </div>
    </div>
  )
}

function RegistryCard({ p }: { p: ProfessionalCard }) {
  const gw = useGateway()
  const records = useVerificationRecords([p.id])
  const last = records.data?.find((r) => r.check_type === 'registro_conselho')
  const verify = useAdminAction(
    (a: { r: CheckResult; method: string; notes: string }) =>
      gw.rpc('pp_verify_registry', { p_professional_id: p.id, p_result: a.r, p_method: a.method, p_notes: a.notes.trim() || null }),
    'Conferência registrada',
  )
  return (
    <Card
      title="Registro no conselho"
      description="Consulte o portal oficial e registre o resultado. “Divergente” despublica o profissional."
      actions={p.category === 'medico' ? <ExternalButton href={CFM_BUSCA_MEDICOS} size="sm" icon={<ExternalLink className="size-3.5" />}>Portal do CFM</ExternalButton> : null}
    >
      <p className="mb-3 text-sm">
        <span className="font-medium">{councilLine(p) ?? 'Registro não informado'}</span>
        {last ? (
          <span className="ml-2 text-navy-500">· última conferência: {RESULT_LABEL[last.result]} em {formatDate(last.checked_at)}</span>
        ) : (
          <span className="ml-2 text-navy-500">· ainda não conferido</span>
        )}
      </p>
      <VerifyForm defaultMethod={p.category === 'medico' ? 'portal_cfm' : 'portal_conselho'} busy={verify.isPending} onSubmit={(r, method, notes) => verify.mutate({ r, method, notes })} />
    </Card>
  )
}

function CredentialsCard({ p }: { p: ProfessionalCard }) {
  const ref = useReferenceData()
  const [open, setOpen] = useState<CardCredential | null>(null)
  return (
    <Card title="Títulos e RQE" description="RQE validado libera a especialidade no site. Pós-graduação de médico nunca é exibida como especialidade.">
      {p.credentials.length === 0 ? (
        <p className="text-sm text-navy-400">Nenhum título informado.</p>
      ) : (
        <ul className="divide-y divide-line rounded-xl border border-line">
          {p.credentials.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center gap-3 px-3 py-2.5 text-sm">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{c.title}</p>
                <p className="text-xs text-navy-500">
                  {CREDENTIAL_LABEL[c.kind].split(' — ')[0]}
                  {c.registry_number ? ` · nº ${c.registry_number}${c.registry_uf ? `/${c.registry_uf}` : ''}` : ''}
                  {c.specialty_id ? ` · ${ref.specialtyById.get(c.specialty_id)?.name ?? ''}` : ''}
                  {c.institution ? ` · ${c.institution}` : ''}
                  {c.year_end ? ` · ${c.year_end}` : ''}
                </p>
                {p.category === 'medico' && (c.kind === 'pos_graduacao' || c.kind === 'curso') ? (
                  <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-navy-500">Não especialista</p>
                ) : null}
              </div>
              <StatusBadge status={c.verification_status} />
              <Button size="sm" variant="outline" onClick={() => setOpen(c)}>Conferir</Button>
            </li>
          ))}
        </ul>
      )}
      {open ? <CredentialSheet p={p} c={open} onClose={() => setOpen(null)} /> : null}
    </Card>
  )
}

function CredentialSheet({ p, c, onClose }: { p: ProfessionalCard; c: CardCredential; onClose: () => void }) {
  const gw = useGateway()
  const ref = useReferenceData()
  const verify = useAdminAction(
    (a: { r: CheckResult; method: string; notes: string }) =>
      gw.rpc('pp_verify_credential', { p_credential_id: c.id, p_result: a.r, p_method: a.method, p_notes: a.notes.trim() || null }),
    'Conferência do título registrada',
  )
  return (
    <Sheet open onClose={onClose} title={c.kind === 'rqe' ? 'Conferir RQE' : 'Conferir título'} description={professionalName(p)}>
      <div className="space-y-4">
        <dl className="divide-y divide-line rounded-xl border border-line text-sm">
          {([
            ['Tipo', CREDENTIAL_LABEL[c.kind]],
            ['Título', c.title],
            ['Número', c.registry_number ? `${c.registry_number}${c.registry_uf ? ` / ${c.registry_uf}` : ''}` : '—'],
            ['Especialidade', c.specialty_id ? ref.specialtyById.get(c.specialty_id)?.name : '—'],
            ['Instituição', c.institution ?? '—'],
            ['Situação atual', VERIFICATION_LABEL[c.verification_status]],
          ] as [string, ReactNode][]).map(([k, v]) => (
            <div key={k} className="grid grid-cols-[120px_1fr] gap-3 px-3 py-2"><dt className="text-navy-400">{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
        {c.kind === 'rqe' ? (
          <Notice tone="info">
            Confirme no portal do CFM se o RQE {c.registry_number} está registrado para {councilLine(p)} na especialidade indicada. Ao marcar como
            conferido, a especialidade passa a aparecer no site.
          </Notice>
        ) : (
          <Notice tone="info">Confira o certificado ou diploma. Títulos acadêmicos e pós-graduações não se tornam especialidade médica.</Notice>
        )}
        {c.kind === 'rqe' ? <ExternalButton href={CFM_BUSCA_MEDICOS} size="sm" icon={<ExternalLink className="size-3.5" />}>Abrir portal do CFM</ExternalButton> : null}
        <VerifyForm
          defaultMethod={c.kind === 'rqe' ? 'portal_cfm' : 'documento'}
          busy={verify.isPending}
          onSubmit={(r, method, notes) => verify.mutate({ r, method, notes }, { onSuccess: onClose })}
        />
      </div>
    </Sheet>
  )
}

function SchedulesCard({ p }: { p: ProfessionalCard }) {
  const ref = useReferenceData()
  const est = new Map(p.establishments.map((e) => [e.id, e.name]))
  return (
    <Card title="Agenda territorial" description="Confirme dias e locais com o profissional ou o estabelecimento. Confirmação de agenda não significa vaga.">
      {p.schedules.length === 0 ? (
        <p className="text-sm text-navy-400">Nenhum período informado.</p>
      ) : (
        <ul className="space-y-2">
          {p.schedules.map((s) => (
            <ScheduleRow
              key={`${s.id}-${s.status}-${s.slots_confirmed_until ?? ''}`}
              s={s}
              label={`${WEEKDAYS[s.weekday]} · ${ref.municipalityById.get(s.municipality_id)?.name ?? ''}${s.establishment_id ? ` · ${est.get(s.establishment_id) ?? ''}` : ''}`}
            />
          ))}
        </ul>
      )}
    </Card>
  )
}

export function ScheduleRow({ s, label }: { s: CardSchedule; label: string }) {
  const gw = useGateway()
  const [status, setStatus] = useState<ScheduleStatus>(s.status)
  const [slots, setSlots] = useState(s.slots_confirmed_until ?? '')
  const save = useAdminAction(
    () => gw.rpc('pp_set_schedule_status', { p_schedule_id: s.id, p_status: status, p_slots_until: status === 'confirmada' && slots ? slots : null }),
    'Agenda atualizada',
  )
  const today = new Date().toISOString().slice(0, 10)
  return (
    <li className="rounded-xl border border-line p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium">{label}</p>
          <p className="text-xs text-navy-500">
            {s.start_time ? `${formatTime(s.start_time)}${s.end_time ? `–${formatTime(s.end_time)}` : ''} · ` : ''}
            {FREQUENCY_LABEL[s.frequency] ?? s.frequency}
            {s.confirmed_at ? ` · confirmada em ${formatDate(s.confirmed_at)}` : ''}
            {s.has_confirmed_slots ? ` · vagas confirmadas até ${formatDate(s.slots_confirmed_until)}` : ''}
          </p>
        </div>
        <Badge tone={s.status === 'confirmada' ? 'navy' : s.status === 'desatualizada' ? 'muted' : 'baby'}>{SCHEDULE_STATUS_LABEL[s.status]}</Badge>
      </div>
      <div className="mt-3 grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <Field label="Situação">
          {(id) => (
            <Select id={id} value={status} onChange={(e) => setStatus(e.target.value as ScheduleStatus)}>
              {Object.entries(SCHEDULE_STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
          )}
        </Field>
        <Field label="Vagas confirmadas até" hint="Opcional. Só com confirmação direta.">
          {(id, d) => <Input id={id} aria-describedby={d} type="date" min={today} disabled={status !== 'confirmada'} value={slots} onChange={(e) => setSlots(e.target.value)} />}
        </Field>
        <Button size="sm" className="mb-[22px] h-11" loading={save.isPending} onClick={() => save.mutate(undefined)}>Salvar</Button>
      </div>
    </li>
  )
}

function Summary({ p }: { p: ProfessionalCard }) {
  const ref = useReferenceData()
  return (
    <Card title="Dados cadastrados">
      <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
        <Item k="Especialidades">
          {p.specialties.length
            ? p.specialties.map((s) => (
                <span key={s.id} className="mr-1.5 inline-flex items-center gap-1">
                  {s.name}
                  {!s.is_public ? <Badge tone="muted" title="Não aparece no site até o RQE ser validado">oculta</Badge> : null}
                </span>
              ))
            : '—'}
        </Item>
        <Item k="Municípios (presença)">{p.municipality_ids.map((m) => ref.municipalityById.get(m)?.name).join(', ') || '—'}</Item>
        <Item k="Locais vinculados">{p.establishments.map((e) => e.name).join('; ') || '—'}</Item>
        <Item k="Modalidades">{p.modalities.join(', ').toUpperCase() || '—'}</Item>
        <Item k="Telefone">{p.phone ? formatPhone(p.phone) : '—'}</Item>
        <Item k="WhatsApp">{p.whatsapp ? formatPhone(p.whatsapp) : '—'}</Item>
        <Item k="E-mail">{p.email ?? '—'}</Item>
        <Item k="Site / agendamento">{[p.website, p.booking_url].filter(Boolean).join(' · ') || '—'}</Item>
        <Item k="Cadastrado em">{formatDateTime(p.created_at)}</Item>
        <Item k="Atualizado em">{formatDateTime(p.updated_at)}</Item>
      </dl>
    </Card>
  )
}

function Item({ k, children }: { k: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-navy-400">{k}</dt>
      <dd className="mt-0.5 break-words">{children}</dd>
    </div>
  )
}

function HistoryCard({ p }: { p: ProfessionalCard }) {
  const records = useVerificationRecords([p.id, ...p.credentials.map((c) => c.id)])
  const audit = useAuditFor('professionals', p.id)
  const staff = useStaffNames()
  return (
    <Card title="Histórico">
      <div className="space-y-5">
        <div>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-navy-400">Conferências</h3>
          {records.data?.length ? (
            <ol className="space-y-2.5">
              {records.data.map((r) => (
                <li key={r.id} className="text-[13px]">
                  <p>
                    <span className="font-medium">{CHECK_LABEL[r.check_type] ?? r.check_type}</span>: {RESULT_LABEL[r.result as CheckResult] ?? r.result}
                  </p>
                  <p className="text-xs text-navy-400">
                    {formatDateTime(r.checked_at)} · {METHODS.find(([k]) => k === r.method)?.[1] ?? r.method}
                    {r.checked_by ? ` · ${staff.data?.get(r.checked_by) ?? 'equipe'}` : ''}
                  </p>
                  {r.notes ? <p className="text-xs text-navy-600">“{r.notes}”</p> : null}
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-[13px] text-navy-400">Nenhuma conferência registrada.</p>
          )}
        </div>
        <div>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-navy-400">Alterações</h3>
          {audit.data?.length ? (
            <ol className="space-y-2.5">
              {audit.data.map((a) => {
                const fields = diffKeys(a.old_data, a.new_data)
                return (
                  <li key={a.id} className="text-[13px]">
                    <p>
                      <span className="font-medium">{a.action === 'INSERT' ? 'Criado' : a.action === 'DELETE' ? 'Removido' : a.action === 'SAVE' ? 'Salvo no editor' : 'Alterado'}</span>
                      {a.action === 'UPDATE' && fields.length ? <span className="text-navy-500"> · {fields.slice(0, 4).join(', ')}{fields.length > 4 ? '…' : ''}</span> : null}
                    </p>
                    <p className="text-xs text-navy-400">{formatDateTime(a.occurred_at)} · {a.actor_label ?? 'cadastro público'}{a.context ? ` · ${a.context}` : ''}</p>
                  </li>
                )
              })}
            </ol>
          ) : (
            <p className="text-[13px] text-navy-400">Sem alterações registradas.</p>
          )}
          <Link to={`/admin/auditoria?entidade=professionals&id=${p.id}`} className="mt-3 inline-block text-xs font-medium text-navy-600 underline underline-offset-2">Ver histórico completo</Link>
        </div>
      </div>
    </Card>
  )
}
