// Editor completo de profissional (criação pela equipe e edição).
// Regras do CFM validadas no banco: até 2 especialidades médicas; especialidade
// ou área de atuação de médico só com RQE. Mudanças em RQE/agenda voltam a pendente.
import { useMemo, useState, type ReactNode } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useGateway, useReferenceData } from '@/data/context'
import { useEstablishmentOptions } from '@/data/queries'
import type { CredentialKind, ProfessionalCard, ProfessionalCategory } from '@/domain/types'
import { CATEGORY_LABEL, COUNCIL_BY_CATEGORY, CREDENTIAL_LABEL, FREQUENCY_LABEL, MODALITY_LABEL } from '@/domain/labels'
import { MultiPick } from '@/components/forms/MultiPick'
import { Button } from '@/components/ui/Button'
import { ChipToggle, Field, Input, Select, Textarea } from '@/components/ui/Form'
import { Notice } from '@/components/ui/Feedback'
import { WEEKDAYS } from '@/lib/format'
import { isHttpUrl, isValidEmail, isValidPhone, onlyDigits } from '@/lib/validators'
import { useAdminAction } from '../ui'

const UFS = 'AC AL AM AP BA CE DF ES GO MA MG MS MT PA PB PE PI PR RJ RN RO RR RS SC SE SP TO'.split(' ')
const OTHER_KINDS: Exclude<CredentialKind, 'rqe'>[] = ['residencia', 'pos_graduacao', 'mestrado', 'doutorado', 'curso', 'outro']

interface RqeDraft { id?: string; number: string; uf: string }
interface CredDraft { id?: string; kind: Exclude<CredentialKind, 'rqe'>; title: string; institution: string; year_end: string }
interface SchedDraft { id?: string; municipality_id: string; establishment_id: string; weekday: string; start_time: string; end_time: string; frequency: string; notes: string }

interface Draft {
  full_name: string
  display_name: string
  category: ProfessionalCategory | ''
  council: string
  council_number: string
  council_uf: string
  bio: string
  experience: string
  photo_url: string
  phone: string
  whatsapp: string
  email: string
  instagram: string
  website: string
  booking_url: string
  plan: 'gratuito' | 'ampliado'
  specialty_ids: string[]
  primary: string
  rqe: Record<string, RqeDraft>
  credentials: CredDraft[]
  municipality_ids: string[]
  modality_slugs: string[]
  establishment_ids: string[]
  schedules: SchedDraft[]
}

function fromCard(p: ProfessionalCard | null, declared: number[]): Draft {
  if (!p) {
    return {
      full_name: '', display_name: '', category: '', council: '', council_number: '', council_uf: 'RO', bio: '', experience: '',
      photo_url: '', phone: '', whatsapp: '', email: '', instagram: '', website: '', booking_url: '', plan: 'gratuito',
      specialty_ids: [], primary: '', rqe: {}, credentials: [], municipality_ids: [], modality_slugs: [], establishment_ids: [], schedules: [],
    }
  }
  const rqe: Record<string, RqeDraft> = {}
  for (const c of p.credentials) {
    if (c.kind === 'rqe' && c.specialty_id != null) rqe[String(c.specialty_id)] = { id: c.id, number: c.registry_number ?? '', uf: c.registry_uf ?? 'RO' }
  }
  return {
    full_name: p.full_name, display_name: p.display_name ?? '', category: p.category, council: p.council ?? '',
    council_number: p.council_number ?? '', council_uf: p.council_uf ?? 'RO', bio: p.bio ?? '', experience: p.experience ?? '',
    photo_url: p.photo_url ?? '', phone: p.phone ?? '', whatsapp: p.whatsapp ?? '', email: p.email ?? '', instagram: p.instagram ?? '',
    website: p.website ?? '', booking_url: p.booking_url ?? '', plan: p.plan,
    specialty_ids: p.specialty_ids.map(String),
    primary: String(p.specialties.find((s) => s.is_primary)?.id ?? p.specialty_ids[0] ?? ''),
    rqe,
    credentials: p.credentials
      .filter((c) => c.kind !== 'rqe')
      .map((c) => ({ id: c.id, kind: c.kind as Exclude<CredentialKind, 'rqe'>, title: c.title, institution: c.institution ?? '', year_end: c.year_end ? String(c.year_end) : '' })),
    municipality_ids: declared.map(String),
    modality_slugs: p.modalities,
    establishment_ids: p.establishments.map((e) => e.id),
    schedules: p.schedules.map((s) => ({
      id: s.id, municipality_id: String(s.municipality_id), establishment_id: s.establishment_id ?? '', weekday: String(s.weekday),
      start_time: s.start_time?.slice(0, 5) ?? '', end_time: s.end_time?.slice(0, 5) ?? '', frequency: s.frequency, notes: s.notes ?? '',
    })),
  }
}

type Errors = Record<string, string>

export function ProfessionalEditor({
  initial, declared, onSaved, onCancel,
}: { initial: ProfessionalCard | null; declared: number[]; onSaved: (id: string) => void; onCancel: () => void }) {
  const ref = useReferenceData()
  const gw = useGateway()
  const [d, setD] = useState<Draft>(() => fromCard(initial, declared))
  const [errors, setErrors] = useState<Errors>({})
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }))
  const isDoctor = d.category === 'medico'

  const specOptions = useMemo(
    () =>
      ref.specialties
        .filter((s) => (isDoctor ? s.kind !== 'profissao' : s.kind === 'profissao' || s.kind === 'servico'))
        .map((s) => ({
          key: String(s.id),
          label: s.name,
          detail: s.kind === 'especialidade_medica' ? 'Especialidade médica (exige RQE)' : s.kind === 'area_atuacao' ? 'Área de atuação (exige RQE)' : s.kind === 'profissao' ? 'Profissão' : 'Serviço',
        })),
    [ref, isDoctor],
  )
  const municipalityOptions = useMemo(() => ref.municipalities.map((m) => ({ key: String(m.id), label: m.name, detail: ref.regionById.get(m.health_region_id)?.name })), [ref])
  const presenceIds = [...new Set([...d.municipality_ids, ...d.schedules.map((s) => s.municipality_id)].filter(Boolean).map(Number))]
  const estOpts = useEstablishmentOptions(presenceIds)
  const establishmentOptions = useMemo(() => {
    const map = new Map<string, { key: string; label: string; detail?: string }>()
    for (const e of initial?.establishments ?? []) map.set(e.id, { key: e.id, label: e.name, detail: ref.municipalityById.get(e.municipality_id)?.name })
    for (const e of estOpts.data ?? []) map.set(e.id, { key: e.id, label: e.name, detail: `${e.type_name} · ${ref.municipalityById.get(e.municipality_id)?.name ?? ''}` })
    return [...map.values()]
  }, [estOpts.data, initial, ref])

  const needsRqe = (id: string) => {
    const k = ref.specialtyById.get(Number(id))?.kind
    return isDoctor && (k === 'especialidade_medica' || k === 'area_atuacao')
  }

  const validate = (): Errors => {
    const e: Errors = {}
    if (d.full_name.trim().length < 5) e.full_name = 'Informe o nome completo.'
    if (!d.category) e.category = 'Escolha a profissão.'
    if (d.category === 'outro' && !d.council.trim()) e.council = 'Informe a sigla do conselho.'
    if (d.category && !d.council_number.trim()) e.council_number = 'Informe o número de registro.'
    if (d.phone && !isValidPhone(d.phone)) e.phone = 'Telefone inválido (DDD + número).'
    if (d.whatsapp && !isValidPhone(d.whatsapp)) e.whatsapp = 'WhatsApp inválido (DDD + número).'
    if (d.email && !isValidEmail(d.email)) e.email = 'E-mail inválido.'
    for (const k of ['website', 'booking_url', 'photo_url'] as const) if (d[k] && !isHttpUrl(d[k])) e[k] = 'Use um endereço que comece com https://'
    if (isDoctor) {
      const med = d.specialty_ids.filter((id) => ref.specialtyById.get(Number(id))?.kind === 'especialidade_medica')
      if (med.length > 2) e.specialty_ids = 'Médicos podem divulgar até 2 especialidades (Res. CFM 2.336/2023).'
      for (const id of d.specialty_ids) if (needsRqe(id) && !d.rqe[id]?.number.trim()) e[`rqe.${id}`] = 'Informe o número do RQE.'
    }
    d.credentials.forEach((c, i) => {
      if (c.title.trim().length < 3) e[`cred.${i}`] = 'Informe o título.'
      if (c.year_end && !/^(19|20)\d{2}$/.test(c.year_end)) e[`credyear.${i}`] = 'Ano inválido.'
    })
    d.schedules.forEach((s, i) => {
      if (!s.municipality_id) e[`sched.${i}`] = 'Escolha o município.'
      if (s.start_time && s.end_time && s.end_time <= s.start_time) e[`sched.${i}`] = 'O horário final deve ser depois do inicial.'
    })
    return e
  }

  const save = useAdminAction(async () => {
    const credentials = [
      ...d.specialty_ids.filter(needsRqe).map((id) => ({
        id: d.rqe[id]?.id ?? null,
        kind: 'rqe',
        title: `RQE — ${ref.specialtyById.get(Number(id))?.name ?? ''}`,
        registry_number: d.rqe[id]?.number.trim(),
        registry_uf: d.rqe[id]?.uf || 'RO',
        specialty_id: Number(id),
      })),
      ...d.credentials.map((c) => ({ id: c.id ?? null, kind: c.kind, title: c.title.trim(), institution: c.institution.trim() || null, year_end: c.year_end ? Number(c.year_end) : null })),
    ]
    const payload = {
      id: initial?.id ?? null,
      data_origin: initial ? undefined : 'admin',
      verification_status: initial?.verification_status ?? 'pendente',
      is_published: initial?.is_published ?? false,
      full_name: d.full_name.trim(),
      display_name: d.display_name.trim() || null,
      category: d.category,
      council: d.category === 'outro' ? d.council.trim() : COUNCIL_BY_CATEGORY[d.category as ProfessionalCategory],
      council_number: d.council_number.trim(),
      council_uf: d.council_uf,
      bio: d.bio.trim() || null,
      experience: d.experience.trim() || null,
      photo_url: d.photo_url.trim() || null,
      phone: onlyDigits(d.phone) || null,
      whatsapp: onlyDigits(d.whatsapp) || null,
      email: d.email.trim() || null,
      instagram: d.instagram.trim() || null,
      website: d.website.trim() || null,
      booking_url: d.booking_url.trim() || null,
      plan: d.plan,
      specialty_ids: d.specialty_ids.map(Number),
      primary_specialty_id: d.primary && d.specialty_ids.includes(d.primary) ? Number(d.primary) : d.specialty_ids[0] ? Number(d.specialty_ids[0]) : null,
      credentials,
      municipality_ids: d.municipality_ids.map(Number),
      modality_slugs: d.modality_slugs,
      establishment_ids: d.establishment_ids,
      schedules: d.schedules.map((s) => ({
        id: s.id ?? null,
        municipality_id: Number(s.municipality_id),
        establishment_id: s.establishment_id || null,
        weekday: Number(s.weekday),
        start_time: s.start_time || null,
        end_time: s.end_time || null,
        frequency: s.frequency,
        notes: s.notes.trim() || null,
      })),
    }
    return gw.rpc<string>('pp_admin_save_professional', { payload })
  }, initial ? 'Dados do profissional salvos' : 'Profissional cadastrado (pendente de validação)')

  const submit = () => {
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) return
    save.mutate(undefined, { onSuccess: (id) => onSaved(id as string) })
  }

  const text = (k: keyof Draft, label: string, opts: { hint?: string; required?: boolean; type?: string; className?: string } = {}) => (
    <Field label={label} hint={opts.hint} required={opts.required} error={errors[k]} className={opts.className}>
      {(id, desc, inv) => (
        <Input id={id} aria-describedby={desc} aria-invalid={inv} type={opts.type ?? 'text'} value={d[k] as string} onChange={(e) => set(k, e.target.value as never)} />
      )}
    </Field>
  )

  return (
    <div className="space-y-5">
      {!initial ? (
        <Notice tone="info">
          O cadastro feito pela equipe também começa como pendente: só é publicado depois que o registro no conselho for conferido.
        </Notice>
      ) : null}
      <Block title="Identificação">
        <div className="grid gap-4 sm:grid-cols-2">
          {text('full_name', 'Nome completo', { required: true })}
          {text('display_name', 'Nome de exibição', { hint: 'Opcional. Ex.: Dra. Ana Souza.' })}
          <Field label="Profissão" required error={errors.category}>
            {(id, desc, inv) => (
              <Select id={id} aria-describedby={desc} aria-invalid={inv} value={d.category} disabled={Boolean(initial)} onChange={(e) => setD((x) => ({ ...x, category: e.target.value as ProfessionalCategory, specialty_ids: [], rqe: {} }))}>
                <option value="">Escolha…</option>
                {Object.entries(CATEGORY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </Select>
            )}
          </Field>
          {d.category === 'outro' ? text('council', 'Conselho (sigla)', { required: true }) : (
            <Field label="Conselho">{(id) => <Input id={id} value={d.category ? COUNCIL_BY_CATEGORY[d.category] : ''} disabled />}</Field>
          )}
          {text('council_number', 'Número de registro', { required: true })}
          <Field label="UF do registro">
            {(id) => <Select id={id} value={d.council_uf} onChange={(e) => set('council_uf', e.target.value)}>{UFS.map((u) => <option key={u}>{u}</option>)}</Select>}
          </Field>
        </div>
        {initial ? <p className="mt-2 text-xs text-navy-400">A profissão não pode ser trocada depois do cadastro (afeta as regras de especialidade).</p> : null}
      </Block>

      <Block title="Especialidades e serviços" description={isDoctor ? 'Especialidade e área de atuação só aparecem no site depois que o RQE for validado.' : undefined}>
        {!d.category ? (
          <p className="text-sm text-navy-400">Escolha a profissão primeiro.</p>
        ) : (
          <MultiPick
            label="Adicionar especialidade ou serviço"
            options={specOptions}
            selected={d.specialty_ids}
            onChange={(ids) => set('specialty_ids', ids)}
            renderSelected={(item, remove) => (
              <div className="rounded-xl border border-line bg-white p-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium">{item.label}</p>
                    <p className="text-xs text-navy-400">{item.detail}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 text-xs text-navy-600">
                      <input type="radio" name="primary" checked={d.primary === item.key} onChange={() => set('primary', item.key)} className="accent-navy-700" />
                      Principal
                    </label>
                    <button type="button" onClick={remove} className="grid size-8 place-items-center rounded-lg text-navy-400 hover:bg-baby-100" aria-label={`Remover ${item.label}`}>
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
                {needsRqe(item.key) ? (
                  <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_96px]">
                    <Field label="Número do RQE" required error={errors[`rqe.${item.key}`]}>
                      {(id, desc, inv) => (
                        <Input id={id} aria-describedby={desc} aria-invalid={inv} value={d.rqe[item.key]?.number ?? ''} onChange={(e) => set('rqe', { ...d.rqe, [item.key]: { ...d.rqe[item.key], uf: d.rqe[item.key]?.uf ?? 'RO', number: e.target.value } })} />
                      )}
                    </Field>
                    <Field label="UF">
                      {(id) => (
                        <Select id={id} value={d.rqe[item.key]?.uf ?? 'RO'} onChange={(e) => set('rqe', { ...d.rqe, [item.key]: { ...d.rqe[item.key], number: d.rqe[item.key]?.number ?? '', uf: e.target.value } })}>
                          {UFS.map((u) => <option key={u}>{u}</option>)}
                        </Select>
                      )}
                    </Field>
                  </div>
                ) : null}
              </div>
            )}
          />
        )}
        {errors.specialty_ids ? <p role="alert" className="mt-2 text-xs font-medium text-danger">{errors.specialty_ids}</p> : null}
      </Block>

      <Block title="Formação e títulos" description={isDoctor ? 'Pós-graduação, cursos, mestrado e doutorado aparecem como títulos, nunca como especialidade (NÃO ESPECIALISTA).' : undefined}>
        <div className="space-y-3">
          {d.credentials.map((c, i) => (
            <div key={c.id ?? `n${i}`} className="grid gap-3 rounded-xl border border-line p-3 sm:grid-cols-[180px_1fr_1fr_90px_40px]">
              <Field label="Tipo">
                {(id) => (
                  <Select id={id} value={c.kind} onChange={(e) => set('credentials', d.credentials.map((x, j) => (j === i ? { ...x, kind: e.target.value as CredDraft['kind'] } : x)))}>
                    {OTHER_KINDS.map((k) => <option key={k} value={k}>{CREDENTIAL_LABEL[k]}</option>)}
                  </Select>
                )}
              </Field>
              <Field label="Título" error={errors[`cred.${i}`]}>
                {(id, desc, inv) => <Input id={id} aria-describedby={desc} aria-invalid={inv} value={c.title} onChange={(e) => set('credentials', d.credentials.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />}
              </Field>
              <Field label="Instituição">
                {(id) => <Input id={id} value={c.institution} onChange={(e) => set('credentials', d.credentials.map((x, j) => (j === i ? { ...x, institution: e.target.value } : x)))} />}
              </Field>
              <Field label="Conclusão" error={errors[`credyear.${i}`]}>
                {(id, desc, inv) => <Input id={id} aria-describedby={desc} aria-invalid={inv} inputMode="numeric" maxLength={4} value={c.year_end} onChange={(e) => set('credentials', d.credentials.map((x, j) => (j === i ? { ...x, year_end: onlyDigits(e.target.value) } : x)))} />}
              </Field>
              <button type="button" onClick={() => set('credentials', d.credentials.filter((_, j) => j !== i))} className="mt-6 grid size-10 place-items-center rounded-lg text-navy-400 hover:bg-baby-100" aria-label="Remover título">
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
          <Button variant="soft" size="sm" icon={<Plus className="size-4" />} onClick={() => set('credentials', [...d.credentials, { kind: 'pos_graduacao', title: '', institution: '', year_end: '' }])}>
            Adicionar título
          </Button>
        </div>
      </Block>

      <Block title="Onde atende">
        <div className="space-y-5">
          <MultiPick label="Municípios em que atende" options={municipalityOptions} selected={d.municipality_ids} onChange={(ids) => set('municipality_ids', ids)} placeholder="Digite o município" />
          <div>
            <p className="mb-2 text-[13px] font-medium text-navy-800">Modalidades</p>
            <div className="flex flex-wrap gap-2">
              {ref.modalities.map((m) => (
                <ChipToggle
                  key={m.slug}
                  selected={d.modality_slugs.includes(m.slug)}
                  onClick={() => set('modality_slugs', d.modality_slugs.includes(m.slug) ? d.modality_slugs.filter((x) => x !== m.slug) : [...d.modality_slugs, m.slug])}
                >
                  {MODALITY_LABEL[m.slug] ?? m.name}
                </ChipToggle>
              ))}
            </div>
          </div>
          <MultiPick
            label="Estabelecimentos vinculados"
            options={establishmentOptions}
            selected={d.establishment_ids}
            onChange={(ids) => set('establishment_ids', ids)}
            placeholder={presenceIds.length ? 'Digite o nome do local' : 'Escolha os municípios primeiro'}
            emptyHint="Nenhum estabelecimento publicado com esse nome nos municípios escolhidos."
          />
        </div>
      </Block>

      <Block title="Agenda territorial" description="Dias e locais de atendimento. Não indicam vaga disponível. Alterar local, dia ou horário desfaz a confirmação anterior.">
        <div className="space-y-3">
          {d.schedules.map((s, i) => {
            const upd = (patch: Partial<SchedDraft>) => set('schedules', d.schedules.map((x, j) => (j === i ? { ...x, ...patch } : x)))
            const ests = establishmentOptions.filter((o) => estOpts.data?.find((e) => e.id === o.key)?.municipality_id === Number(s.municipality_id) || initial?.establishments.find((e) => e.id === o.key)?.municipality_id === Number(s.municipality_id))
            return (
              <div key={s.id ?? `s${i}`} className="grid gap-3 rounded-xl border border-line p-3 sm:grid-cols-2 lg:grid-cols-[1.2fr_1.4fr_130px_100px_100px_120px_40px]">
                <Field label="Município" error={errors[`sched.${i}`]}>
                  {(id, desc, inv) => (
                    <Select id={id} aria-describedby={desc} aria-invalid={inv} value={s.municipality_id} onChange={(e) => upd({ municipality_id: e.target.value, establishment_id: '' })}>
                      <option value="">Escolha…</option>
                      {ref.municipalities.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </Select>
                  )}
                </Field>
                <Field label="Local (opcional)">
                  {(id) => (
                    <Select id={id} value={s.establishment_id} onChange={(e) => upd({ establishment_id: e.target.value })}>
                      <option value="">Não informado</option>
                      {ests.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
                    </Select>
                  )}
                </Field>
                <Field label="Dia">
                  {(id) => <Select id={id} value={s.weekday} onChange={(e) => upd({ weekday: e.target.value })}>{WEEKDAYS.map((w, k) => <option key={w} value={k}>{w}</option>)}</Select>}
                </Field>
                <Field label="Início">{(id) => <Input id={id} type="time" value={s.start_time} onChange={(e) => upd({ start_time: e.target.value })} />}</Field>
                <Field label="Fim">{(id) => <Input id={id} type="time" value={s.end_time} onChange={(e) => upd({ end_time: e.target.value })} />}</Field>
                <Field label="Frequência">
                  {(id) => <Select id={id} value={s.frequency} onChange={(e) => upd({ frequency: e.target.value })}>{Object.entries(FREQUENCY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>}
                </Field>
                <button type="button" onClick={() => set('schedules', d.schedules.filter((_, j) => j !== i))} className="mt-6 grid size-10 place-items-center rounded-lg text-navy-400 hover:bg-baby-100" aria-label="Remover período">
                  <Trash2 className="size-4" />
                </button>
              </div>
            )
          })}
          <Button
            variant="soft"
            size="sm"
            icon={<Plus className="size-4" />}
            onClick={() => set('schedules', [...d.schedules, { municipality_id: d.municipality_ids[0] ?? '', establishment_id: '', weekday: '1', start_time: '', end_time: '', frequency: 'semanal', notes: '' }])}
          >
            Adicionar período
          </Button>
        </div>
      </Block>

      <Block title="Contatos e apresentação">
        <div className="grid gap-4 sm:grid-cols-2">
          {text('phone', 'Telefone', { type: 'tel' })}
          {text('whatsapp', 'WhatsApp', { type: 'tel' })}
          {text('email', 'E-mail', { type: 'email' })}
          {text('instagram', 'Instagram', { hint: 'Usuário, sem @.' })}
          {text('website', 'Site')}
          {text('booking_url', 'Agendamento on-line')}
          {text('photo_url', 'Foto (URL https)', { className: 'sm:col-span-2', hint: 'Somente imagem autorizada pelo profissional.' })}
          <Field label="Apresentação" className="sm:col-span-2">
            {(id) => <Textarea id={id} maxLength={1500} value={d.bio} onChange={(e) => set('bio', e.target.value)} />}
          </Field>
          <Field label="Experiência" className="sm:col-span-2">
            {(id) => <Textarea id={id} maxLength={2000} value={d.experience} onChange={(e) => set('experience', e.target.value)} />}
          </Field>
          <Field label="Plano" hint="O plano nunca altera a validação nem a ordem dos resultados.">
            {(id, desc) => (
              <Select id={id} aria-describedby={desc} value={d.plan} onChange={(e) => set('plan', e.target.value as Draft['plan'])}>
                <option value="gratuito">Gratuito</option>
                <option value="ampliado">Perfil ampliado</option>
              </Select>
            )}
          </Field>
        </div>
      </Block>

      {Object.keys(errors).length ? <Notice tone="error">Revise os campos destacados.</Notice> : null}
      <div className="sticky bottom-0 -mx-4 flex justify-end gap-2 border-t border-line bg-white/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border">
        <Button variant="ghost" onClick={onCancel}>Cancelar</Button>
        <Button loading={save.isPending} onClick={submit}>{initial ? 'Salvar alterações' : 'Cadastrar profissional'}</Button>
      </div>
    </div>
  )
}

function Block({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-4 sm:p-5">
      <h2 className="text-[15px] font-semibold">{title}</h2>
      {description ? <p className="mt-0.5 text-xs leading-relaxed text-navy-400">{description}</p> : null}
      <div className="mt-4">{children}</div>
    </section>
  )
}
