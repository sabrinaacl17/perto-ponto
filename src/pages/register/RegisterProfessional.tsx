import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, ArrowRight, Info, Plus, Send, Trash2 } from 'lucide-react'
import { FormCard, Stepper, SubmitSuccess, type Errors } from '@/components/forms/Wizard'
import { MultiPick } from '@/components/forms/MultiPick'
import { Button } from '@/components/ui/Button'
import { Checkbox, ChipToggle, Field, Input, Select, Textarea } from '@/components/ui/Form'
import { Notice } from '@/components/ui/Feedback'
import { useGateway, useReferenceData } from '@/data/context'
import { useEstablishmentOptions } from '@/data/queries'
import { DataError } from '@/db/contract'
import {
  CATEGORY_LABEL, COUNCIL_BY_CATEGORY, CREDENTIAL_HINT, CREDENTIAL_LABEL, FREQUENCY_LABEL, MODALITY_LABEL, PROFESSION_SLUG_BY_CATEGORY,
} from '@/domain/labels'
import type { CredentialKind, ProfessionalCategory } from '@/domain/types'
import { WEEKDAYS } from '@/lib/format'
import { cn } from '@/lib/cn'

const STEPS = ['Identificação', 'Especialidades', 'Onde atende', 'Contatos', 'Revisão']
const UFS = 'AC AL AM AP BA CE DF ES GO MA MG MS MT PA PB PE PI PR RJ RN RO RR RS SC SE SP TO'.split(' ')
const CRED_KINDS: Exclude<CredentialKind, 'rqe'>[] = ['residencia', 'pos_graduacao', 'mestrado', 'doutorado', 'curso', 'outro']
const GENERAL_SLUG = 'atendimento-medico-geral'
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

interface SpecPick { id: number; rqe: string; rqe_uf: string }
interface CredRow { kind: Exclude<CredentialKind, 'rqe'>; title: string; institution: string; year_end: string }
interface SchedRow { municipality_id: string; establishment_id: string; weekday: string; start_time: string; end_time: string; frequency: string; notes: string }

interface Draft {
  category: ProfessionalCategory | ''
  full_name: string
  display_name: string
  council: string
  council_number: string
  council_uf: string
  general: boolean
  specs: SpecPick[]
  extra_ids: number[]
  credentials: CredRow[]
  municipality_ids: number[]
  establishment_ids: string[]
  modality_slugs: string[]
  schedules: SchedRow[]
  phone: string
  whatsapp: string
  email: string
  instagram: string
  website: string
  booking_url: string
  bio: string
  experience: string
  plan: 'gratuito' | 'ampliado'
  requester_name: string
  requester_email: string
  requester_phone: string
  consent: boolean
}

const EMPTY: Draft = {
  category: '', full_name: '', display_name: '', council: '', council_number: '', council_uf: 'RO',
  general: false, specs: [], extra_ids: [], credentials: [], municipality_ids: [], establishment_ids: [], modality_slugs: [],
  schedules: [], phone: '', whatsapp: '', email: '', instagram: '', website: '', booking_url: '', bio: '', experience: '',
  plan: 'gratuito', requester_name: '', requester_email: '', requester_phone: '', consent: false,
}

const digits = (s: string) => s.replace(/\D/g, '')
const validUrl = (s: string) => !s || /^https?:\/\/[^\s.]+\.[^\s]+$/i.test(s.trim())

export function RegisterProfessional() {
  const ref = useReferenceData()
  const gw = useGateway()
  const [step, setStep] = useState(0)
  const [d, setD] = useState<Draft>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [sending, setSending] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }))
  const isDoctor = d.category === 'medico'

  const generalId = ref.specialtyBySlug.get(GENERAL_SLUG)?.id
  const professionId = d.category && d.category !== 'medico' ? ref.specialtyBySlug.get(PROFESSION_SLUG_BY_CATEGORY[d.category] ?? '')?.id : undefined

  const medicalOptions = useMemo(
    () =>
      ref.specialties
        .filter((s) => s.kind === 'especialidade_medica' || s.kind === 'area_atuacao')
        .map((s) => ({ key: String(s.id), label: s.name, detail: s.kind === 'area_atuacao' ? 'Área de atuação' : 'Especialidade médica' })),
    [ref],
  )
  const extraOptions = useMemo(
    () => ref.specialties.filter((s) => s.kind === 'servico' && s.slug !== GENERAL_SLUG).map((s) => ({ key: String(s.id), label: s.name, detail: 'Serviço' })),
    [ref],
  )
  const municipalityOptions = useMemo(() => ref.municipalities.map((m) => ({ key: String(m.id), label: m.name, detail: ref.regionById.get(m.health_region_id)?.name })), [ref])
  const estOpts = useEstablishmentOptions(d.municipality_ids)
  const establishmentOptions = useMemo(
    () =>
      (estOpts.data ?? []).map((e) => ({
        key: e.id,
        label: e.name,
        detail: `${e.type_name} · ${ref.municipalityById.get(e.municipality_id)?.name ?? ''}${e.data_origin === 'demonstrativo' ? ' · demonstrativo' : ''}`,
      })),
    [estOpts.data, ref],
  )

  const specialtyIds = (): number[] => {
    if (isDoctor) return d.general && generalId ? [generalId, ...d.extra_ids] : [...d.specs.map((s) => s.id), ...d.extra_ids]
    return [...(professionId ? [professionId] : []), ...d.extra_ids]
  }

  const validate = (s: number): Errors => {
    const e: Errors = {}
    if (s === 0) {
      if (!d.category) e.category = 'Escolha a profissão.'
      if (d.full_name.trim().length < 5 || !d.full_name.trim().includes(' ')) e.full_name = 'Informe o nome completo.'
      if (d.category === 'outro' && !d.council.trim()) e.council = 'Informe o conselho profissional (sigla).'
      if (!d.council_number.trim()) e.council_number = 'Informe o número de registro.'
      if (!UFS.includes(d.council_uf)) e.council_uf = 'Escolha a UF do registro.'
    }
    if (s === 1) {
      if (isDoctor) {
        if (!d.general && d.specs.length === 0) e.specs = 'Escolha ao menos uma especialidade com RQE, ou marque “Atendimento médico geral”.'
        const med = d.specs.filter((x) => ref.specialtyById.get(x.id)?.kind === 'especialidade_medica')
        if (med.length > 2) e.specs = 'Médicos podem divulgar até 2 especialidades (Res. CFM 2.336/2023).'
        if (!d.general) d.specs.forEach((x, i) => {
          if (!x.rqe.trim()) e[`rqe.${i}`] = 'Informe o número do RQE.'
        })
      } else if (d.category !== 'outro' && !professionId) {
        e.specs = 'Profissão não encontrada no catálogo.'
      } else if (d.category === 'outro' && d.extra_ids.length === 0) {
        e.specs = 'Escolha ao menos um serviço.'
      }
      d.credentials.forEach((c, i) => {
        if (c.title.trim().length < 3) e[`cred.${i}`] = 'Informe o nome do curso ou título.'
        if (c.year_end && !/^(19|20)\d{2}$/.test(c.year_end)) e[`credyear.${i}`] = 'Ano inválido.'
      })
    }
    if (s === 2) {
      if (d.municipality_ids.length === 0) e.municipality_ids = 'Escolha ao menos um município onde atende.'
      d.schedules.forEach((r, i) => {
        if (!r.municipality_id) e[`sched.${i}`] = 'Escolha o município.'
        else if (r.start_time && r.end_time && r.end_time <= r.start_time) e[`sched.${i}`] = 'O horário final deve ser depois do inicial.'
      })
    }
    if (s === 3) {
      if (d.phone && ![10, 11].includes(digits(d.phone).length)) e.phone = 'Use DDD + número (10 ou 11 dígitos).'
      if (d.whatsapp && ![10, 11].includes(digits(d.whatsapp).length)) e.whatsapp = 'Use DDD + número (10 ou 11 dígitos).'
      if (!d.phone && !d.whatsapp) e.phone = 'Informe ao menos um telefone ou WhatsApp para o público.'
      if (d.email && !EMAIL.test(d.email)) e.email = 'E-mail inválido.'
      if (!validUrl(d.website)) e.website = 'Use um endereço completo, começando com https://'
      if (!validUrl(d.booking_url)) e.booking_url = 'Use um endereço completo, começando com https://'
      if (d.bio.length > 1500) e.bio = 'Máximo de 1.500 caracteres.'
    }
    if (s === 4) {
      if (d.requester_name.trim().length < 3) e.requester_name = 'Informe seu nome.'
      if (!EMAIL.test(d.requester_email)) e.requester_email = 'Informe um e-mail válido.'
      if (!d.consent) e.consent = 'É necessário autorizar a publicação para enviar.'
    }
    return e
  }

  const next = () => {
    const e = validate(step)
    setErrors(e)
    if (Object.keys(e).length) {
      requestAnimationFrame(() => document.querySelector('[role="alert"]')?.scrollIntoView({ block: 'center', behavior: 'smooth' }))
      return
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const back = () => {
    setErrors({})
    setStep((s) => Math.max(0, s - 1))
  }

  const submit = async () => {
    for (let s = 0; s < STEPS.length; s++) {
      const e = validate(s)
      if (Object.keys(e).length) {
        setErrors(e)
        setStep(s)
        return
      }
    }
    setSending(true)
    setServerError(null)
    const council = isDoctor ? 'CRM' : d.category === 'outro' ? d.council.trim().toUpperCase() : COUNCIL_BY_CATEGORY[d.category as ProfessionalCategory]
    const credentials = [
      ...(isDoctor && !d.general
        ? d.specs.map((s) => ({ kind: 'rqe', title: `RQE — ${ref.specialtyById.get(s.id)?.name ?? ''}`, registry_number: s.rqe.trim(), registry_uf: s.rqe_uf, specialty_id: s.id }))
        : []),
      ...d.credentials.map((c) => ({ kind: c.kind, title: c.title.trim(), institution: c.institution.trim() || null, year_end: c.year_end ? Number(c.year_end) : null })),
    ]
    const payload = {
      full_name: d.full_name.trim(),
      display_name: d.display_name.trim() || null,
      category: d.category,
      council,
      council_number: d.council_number.trim(),
      council_uf: d.council_uf,
      bio: d.bio.trim() || null,
      experience: d.experience.trim() || null,
      phone: digits(d.phone) || null,
      whatsapp: digits(d.whatsapp) || null,
      email: d.email.trim() || null,
      instagram: d.instagram.trim() || null,
      website: d.website.trim() || null,
      booking_url: d.booking_url.trim() || null,
      plan: d.plan,
      specialty_ids: specialtyIds(),
      primary_specialty_id: specialtyIds()[0],
      credentials,
      municipality_ids: d.municipality_ids,
      modality_slugs: d.modality_slugs,
      establishment_ids: d.establishment_ids,
      schedules: d.schedules.map((r) => ({
        municipality_id: Number(r.municipality_id),
        establishment_id: r.establishment_id || null,
        weekday: Number(r.weekday),
        start_time: r.start_time || null,
        end_time: r.end_time || null,
        frequency: r.frequency,
        notes: r.notes.trim() || null,
      })),
      requester: { name: d.requester_name.trim(), email: d.requester_email.trim(), phone: digits(d.requester_phone) || null },
      consent: true,
    }
    try {
      const id = await gw.rpc<string>('pp_submit_professional', { payload })
      setDone(id)
      window.scrollTo({ top: 0 })
    } catch (err) {
      setServerError(err instanceof DataError || err instanceof Error ? err.message : 'Não foi possível enviar. Tente novamente.')
    } finally {
      setSending(false)
    }
  }

  if (done) {
    return (
      <SubmitSuccess title="Cadastro recebido" protocol={done}>
        <p>Seu perfil está <strong>pendente de validação</strong> e ainda não aparece nas buscas.</p>
        <p>A equipe confere o registro no conselho{isDoctor ? ' e o RQE no portal do CFM' : ''} antes de publicar. O resultado será enviado para {d.requester_email}.</p>
        <p className="text-xs text-navy-400">Nenhum pagamento é solicitado nesta versão. O plano escolhido não interfere na validação.</p>
      </SubmitSuccess>
    )
  }

  const usedEsts = (estOpts.data ?? []).filter((e) => d.establishment_ids.includes(e.id))

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-20 pt-8 sm:px-6">
      <Link to="/cadastro" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-navy-500 hover:text-navy-900">
        <ArrowLeft className="size-4" /> Cadastros
      </Link>
      <h1 className="text-[26px] font-semibold leading-tight">Cadastro de profissional de saúde</h1>
      <p className="mt-1 text-sm text-navy-400">Gratuito. O perfil só é publicado depois da conferência da equipe.</p>
      <div className="mt-5">
        <Stepper steps={STEPS} current={step} onJump={(i) => setStep(i)} />
      </div>

      <div className="mt-6">
        {step === 0 ? (
          <FormCard title="Identificação" description="Dados do registro profissional. Eles são conferidos no conselho antes da publicação.">
            <Field label="Profissão" required error={errors.category}>
              {(id, db, inv) => (
                <Select
                  id={id}
                  aria-describedby={db}
                  aria-invalid={inv}
                  value={d.category}
                  onChange={(e) => {
                    const c = e.target.value as ProfessionalCategory
                    setD((x) => ({ ...x, category: c, council: c === 'outro' ? '' : COUNCIL_BY_CATEGORY[c], specs: [], general: false, extra_ids: [] }))
                  }}
                >
                  <option value="">Selecione…</option>
                  {(Object.keys(CATEGORY_LABEL) as ProfessionalCategory[]).map((c) => (
                    <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>
                  ))}
                </Select>
              )}
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Nome completo" required error={errors.full_name} hint="Como consta no conselho.">
                {(id, db, inv) => <Input id={id} aria-describedby={db} aria-invalid={inv} autoComplete="name" value={d.full_name} onChange={(e) => set('full_name', e.target.value)} />}
              </Field>
              <Field label="Nome de exibição" hint="Opcional. Ex.: Dra. Ana Souza.">
                {(id, db) => <Input id={id} aria-describedby={db} value={d.display_name} onChange={(e) => set('display_name', e.target.value)} />}
              </Field>
            </div>
            <div className="grid gap-5 sm:grid-cols-[1fr_1.4fr_0.8fr]">
              <Field label="Conselho" required error={errors.council}>
                {(id, db, inv) => (
                  <Input id={id} aria-describedby={db} aria-invalid={inv} value={d.council} disabled={d.category !== 'outro'} onChange={(e) => set('council', e.target.value.toUpperCase())} maxLength={12} />
                )}
              </Field>
              <Field label="Número de registro" required error={errors.council_number}>
                {(id, db, inv) => <Input id={id} aria-describedby={db} aria-invalid={inv} value={d.council_number} onChange={(e) => set('council_number', e.target.value)} maxLength={20} inputMode="numeric" />}
              </Field>
              <Field label="UF" required error={errors.council_uf}>
                {(id, db, inv) => (
                  <Select id={id} aria-describedby={db} aria-invalid={inv} value={d.council_uf} onChange={(e) => set('council_uf', e.target.value)}>
                    {UFS.map((u) => <option key={u}>{u}</option>)}
                  </Select>
                )}
              </Field>
            </div>
          </FormCard>
        ) : null}

        {step === 1 ? (
          <FormCard
            title="Especialidades e títulos"
            description={isDoctor ? 'Médicos só aparecem como especialistas com RQE (Registro de Qualificação de Especialista).' : 'Sua profissão já foi incluída. Acrescente serviços e títulos, se quiser.'}
          >
            {isDoctor ? (
              <>
                <Notice title="Regras do CFM (Resolução nº 2.336/2023)">
                  Até 2 especialidades médicas, cada uma com RQE. Pós-graduação lato sensu não é especialidade: registre como título, e ela aparecerá com a expressão “NÃO ESPECIALISTA”.
                </Notice>
                <Checkbox
                  label="Atendimento médico geral (não tenho RQE para divulgar)"
                  hint="Você aparecerá nas buscas de atendimento médico geral, sem especialidade."
                  checked={d.general}
                  onChange={(e) => setD((x) => ({ ...x, general: e.target.checked, specs: e.target.checked ? [] : x.specs }))}
                />
                {!d.general ? (
                  <Field label="Especialidades e áreas de atuação com RQE" required error={errors.specs}>
                    {() => (
                      <MultiPick
                        label="Buscar especialidade"
                        placeholder="Ex.: Neurologia, Cardiologia…"
                        options={medicalOptions}
                        selected={d.specs.map((s) => String(s.id))}
                        onChange={(keys) =>
                          set('specs', keys.map((k) => d.specs.find((s) => String(s.id) === k) ?? { id: Number(k), rqe: '', rqe_uf: d.council_uf }))
                        }
                        renderSelected={(item, remove) => {
                          const i = d.specs.findIndex((s) => String(s.id) === item.key)
                          const s = d.specs[i]
                          return (
                            <div className="rounded-2xl border border-baby-400 bg-baby-50 p-3">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-sm font-semibold">{item.label} <span className="font-normal text-navy-400">· {item.detail}</span></p>
                                <button type="button" onClick={remove} className="grid size-8 place-items-center rounded-lg text-navy-400 hover:bg-baby-200" aria-label={`Remover ${item.label}`}>
                                  <Trash2 className="size-4" />
                                </button>
                              </div>
                              <div className="mt-2 grid grid-cols-[1fr_96px] gap-2">
                                <Field label="Número do RQE" required error={errors[`rqe.${i}`]}>
                                  {(id, db, inv) => (
                                    <Input id={id} aria-describedby={db} aria-invalid={inv} value={s.rqe} inputMode="numeric" maxLength={30}
                                      onChange={(e) => set('specs', d.specs.map((x, j) => (j === i ? { ...x, rqe: e.target.value } : x)))} />
                                  )}
                                </Field>
                                <Field label="UF">
                                  {(id) => (
                                    <Select id={id} value={s.rqe_uf} onChange={(e) => set('specs', d.specs.map((x, j) => (j === i ? { ...x, rqe_uf: e.target.value } : x)))}>
                                      {UFS.map((u) => <option key={u}>{u}</option>)}
                                    </Select>
                                  )}
                                </Field>
                              </div>
                            </div>
                          )
                        }}
                      />
                    )}
                  </Field>
                ) : null}
              </>
            ) : d.category !== 'outro' && professionId ? (
              <p className="rounded-xl bg-baby-50 px-4 py-3 text-sm">
                Profissão: <strong>{ref.specialtyById.get(professionId)?.name}</strong>
              </p>
            ) : null}

            <Field label={d.category === 'outro' ? 'Serviços que realiza' : 'Serviços que também realiza (opcional)'} error={!isDoctor ? errors.specs : undefined}>
              {() => (
                <MultiPick
                  label="Buscar serviço"
                  placeholder="Ex.: Análises clínicas, Vacinação…"
                  options={extraOptions}
                  selected={d.extra_ids.map(String)}
                  onChange={(keys) => set('extra_ids', keys.map(Number))}
                />
              )}
            </Field>

            <div>
              <div className="flex items-center justify-between gap-3">
                <p className="text-[13px] font-medium text-navy-800">Formação e títulos</p>
                <Button size="sm" variant="soft" icon={<Plus className="size-4" />} onClick={() => set('credentials', [...d.credentials, { kind: 'pos_graduacao', title: '', institution: '', year_end: '' }])}>
                  Adicionar título
                </Button>
              </div>
              {d.credentials.length === 0 ? <p className="mt-2 text-xs text-navy-400">Residência, pós-graduação, mestrado, doutorado, cursos.</p> : null}
              <ul className="mt-3 space-y-3">
                {d.credentials.map((c, i) => (
                  <li key={i} className="rounded-2xl border border-line p-3">
                    <div className="grid gap-3 sm:grid-cols-[180px_1fr]">
                      <Field label="Tipo" hint={CREDENTIAL_HINT[c.kind]}>
                        {(id, db) => (
                          <Select id={id} aria-describedby={db} value={c.kind} onChange={(e) => set('credentials', d.credentials.map((x, j) => (j === i ? { ...x, kind: e.target.value as CredRow['kind'] } : x)))}>
                            {CRED_KINDS.map((k) => <option key={k} value={k}>{CREDENTIAL_LABEL[k]}</option>)}
                          </Select>
                        )}
                      </Field>
                      <Field label="Título / curso" required error={errors[`cred.${i}`]}>
                        {(id, db, inv) => (
                          <Input id={id} aria-describedby={db} aria-invalid={inv} value={c.title} onChange={(e) => set('credentials', d.credentials.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
                        )}
                      </Field>
                    </div>
                    <div className="mt-3 grid grid-cols-[1fr_110px_auto] items-end gap-3">
                      <Field label="Instituição">
                        {(id) => <Input id={id} value={c.institution} onChange={(e) => set('credentials', d.credentials.map((x, j) => (j === i ? { ...x, institution: e.target.value } : x)))} />}
                      </Field>
                      <Field label="Conclusão" error={errors[`credyear.${i}`]}>
                        {(id, db, inv) => (
                          <Input id={id} aria-describedby={db} aria-invalid={inv} inputMode="numeric" maxLength={4} placeholder="2020" value={c.year_end}
                            onChange={(e) => set('credentials', d.credentials.map((x, j) => (j === i ? { ...x, year_end: digits(e.target.value) } : x)))} />
                        )}
                      </Field>
                      <Button variant="ghost" size="icon" aria-label="Remover título" onClick={() => set('credentials', d.credentials.filter((_, j) => j !== i))}>
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                    {isDoctor && (c.kind === 'pos_graduacao' || c.kind === 'curso') ? (
                      <p className="mt-2 text-xs font-medium text-navy-600">Será exibido como: {c.title || '…'} — NÃO ESPECIALISTA</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          </FormCard>
        ) : null}

        {step === 2 ? (
          <FormCard title="Onde atende" description="Municípios, locais e dias em que costuma atender. A agenda é informativa: não representa vagas.">
            <Field label="Municípios" required error={errors.municipality_ids}>
              {() => (
                <MultiPick
                  label="Buscar município"
                  placeholder="Digite o município"
                  options={municipalityOptions}
                  selected={d.municipality_ids.map(String)}
                  onChange={(keys) => {
                    const ids = keys.map(Number)
                    setD((x) => ({
                      ...x,
                      municipality_ids: ids,
                      schedules: x.schedules.map((s) => (s.municipality_id && !ids.includes(Number(s.municipality_id)) ? { ...s, municipality_id: '', establishment_id: '' } : s)),
                    }))
                  }}
                />
              )}
            </Field>
            {d.municipality_ids.length ? (
              <Field label="Estabelecimentos onde atende" hint="Locais já cadastrados no Perto Ponto (inclui os do CNES). Se o seu não aparece, cadastre o estabelecimento depois.">
                {() => (
                  <MultiPick
                    label="Buscar estabelecimento"
                    placeholder={estOpts.isLoading ? 'Carregando…' : 'Nome da clínica, hospital…'}
                    options={establishmentOptions}
                    selected={d.establishment_ids}
                    onChange={(keys) => set('establishment_ids', keys)}
                  />
                )}
              </Field>
            ) : null}
            <Field label="Formas de atendimento">
              {() => (
                <div className="flex flex-wrap gap-2">
                  {['sus', 'particular', 'convenio'].map((m) => (
                    <ChipToggle key={m} selected={d.modality_slugs.includes(m)} onClick={() => set('modality_slugs', d.modality_slugs.includes(m) ? d.modality_slugs.filter((x) => x !== m) : [...d.modality_slugs, m])}>
                      {MODALITY_LABEL[m]}
                    </ChipToggle>
                  ))}
                </div>
              )}
            </Field>

            <div>
              <div className="flex items-center justify-between gap-3">
                <p className="text-[13px] font-medium text-navy-800">Agenda territorial</p>
                <Button
                  size="sm"
                  variant="soft"
                  icon={<Plus className="size-4" />}
                  disabled={!d.municipality_ids.length}
                  onClick={() => set('schedules', [...d.schedules, { municipality_id: String(d.municipality_ids[0] ?? ''), establishment_id: '', weekday: '1', start_time: '08:00', end_time: '12:00', frequency: 'semanal', notes: '' }])}
                >
                  Adicionar dia
                </Button>
              </div>
              <p className="mt-1 text-xs text-navy-400">Ex.: “Jaru, toda terça, 8h–12h”. Ela aparecerá como “Agenda informada” até ser confirmada pela equipe.</p>
              <ul className="mt-3 space-y-3">
                {d.schedules.map((r, i) => {
                  const upd = (patch: Partial<SchedRow>) => set('schedules', d.schedules.map((x, j) => (j === i ? { ...x, ...patch } : x)))
                  const ests = usedEsts.filter((e) => String(e.municipality_id) === r.municipality_id)
                  return (
                    <li key={i} className={cn('rounded-2xl border p-3', errors[`sched.${i}`] ? 'border-danger/40' : 'border-line')}>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <Field label="Município" required>
                          {(id) => (
                            <Select id={id} value={r.municipality_id} onChange={(e) => upd({ municipality_id: e.target.value, establishment_id: '' })}>
                              <option value="">Selecione…</option>
                              {d.municipality_ids.map((m) => <option key={m} value={m}>{ref.municipalityById.get(m)?.name}</option>)}
                            </Select>
                          )}
                        </Field>
                        <Field label="Local">
                          {(id) => (
                            <Select id={id} value={r.establishment_id} onChange={(e) => upd({ establishment_id: e.target.value })}>
                              <option value="">Não informar</option>
                              {ests.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
                            </Select>
                          )}
                        </Field>
                        <Field label="Dia da semana">
                          {(id) => (
                            <Select id={id} value={r.weekday} onChange={(e) => upd({ weekday: e.target.value })}>
                              {WEEKDAYS.map((w, k) => <option key={w} value={k}>{w}</option>)}
                            </Select>
                          )}
                        </Field>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-[1fr_1fr_1.2fr_auto] sm:items-end">
                        <Field label="Início">{(id) => <Input id={id} type="time" value={r.start_time} onChange={(e) => upd({ start_time: e.target.value })} />}</Field>
                        <Field label="Fim">{(id) => <Input id={id} type="time" value={r.end_time} onChange={(e) => upd({ end_time: e.target.value })} />}</Field>
                        <Field label="Frequência">
                          {(id) => (
                            <Select id={id} value={r.frequency} onChange={(e) => upd({ frequency: e.target.value })}>
                              {Object.entries(FREQUENCY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                            </Select>
                          )}
                        </Field>
                        <Button variant="ghost" size="icon" aria-label="Remover dia" onClick={() => set('schedules', d.schedules.filter((_, j) => j !== i))}>
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                      <Input className="mt-3" placeholder="Observação (ex.: primeira terça do mês)" maxLength={300} value={r.notes} onChange={(e) => upd({ notes: e.target.value })} aria-label="Observação" />
                      {errors[`sched.${i}`] ? <p role="alert" className="mt-2 text-xs font-medium text-danger">{errors[`sched.${i}`]}</p> : null}
                    </li>
                  )
                })}
              </ul>
            </div>
          </FormCard>
        ) : null}

        {step === 3 ? (
          <FormCard title="Contatos e apresentação" description="Estes dados ficam públicos no perfil depois da validação.">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Telefone" error={errors.phone} hint="Com DDD.">
                {(id, db, inv) => <Input id={id} aria-describedby={db} aria-invalid={inv} type="tel" inputMode="tel" value={d.phone} onChange={(e) => set('phone', e.target.value)} placeholder="(69) 3000-0000" />}
              </Field>
              <Field label="WhatsApp" error={errors.whatsapp}>
                {(id, db, inv) => <Input id={id} aria-describedby={db} aria-invalid={inv} type="tel" inputMode="tel" value={d.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} placeholder="(69) 90000-0000" />}
              </Field>
              <Field label="E-mail público" error={errors.email}>
                {(id, db, inv) => <Input id={id} aria-describedby={db} aria-invalid={inv} type="email" value={d.email} onChange={(e) => set('email', e.target.value)} />}
              </Field>
              <Field label="Instagram">
                {(id) => <Input id={id} value={d.instagram} onChange={(e) => set('instagram', e.target.value)} placeholder="@perfil" />}
              </Field>
              <Field label="Site" error={errors.website}>
                {(id, db, inv) => <Input id={id} aria-describedby={db} aria-invalid={inv} type="url" value={d.website} onChange={(e) => set('website', e.target.value)} placeholder="https://" />}
              </Field>
              <Field label="Link de agendamento" error={errors.booking_url} hint="Se você já usa um sistema de agenda próprio.">
                {(id, db, inv) => <Input id={id} aria-describedby={db} aria-invalid={inv} type="url" value={d.booking_url} onChange={(e) => set('booking_url', e.target.value)} placeholder="https://" />}
              </Field>
            </div>
            <Field label="Apresentação" error={errors.bio} hint={`${d.bio.length}/1500. Evite promessas de resultado, depoimentos e preços (normas éticas de publicidade).`}>
              {(id, db, inv) => <Textarea id={id} aria-describedby={db} aria-invalid={inv} value={d.bio} maxLength={1500} onChange={(e) => set('bio', e.target.value)} />}
            </Field>
            <Field label="Experiência">
              {(id) => <Textarea id={id} value={d.experience} maxLength={2000} onChange={(e) => set('experience', e.target.value)} />}
            </Field>
            <Field label="Plano">
              {() => (
                <div className="grid gap-3 sm:grid-cols-2">
                  {(['gratuito', 'ampliado'] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      aria-pressed={d.plan === p}
                      onClick={() => set('plan', p)}
                      className={cn('rounded-2xl border p-4 text-left transition-colors', d.plan === p ? 'border-baby-600 bg-baby-100' : 'border-line hover:border-baby-500')}
                    >
                      <p className="font-semibold">{p === 'gratuito' ? 'Perfil gratuito' : 'Perfil ampliado'}</p>
                      <p className="mt-1 text-xs leading-relaxed text-navy-500">
                        {p === 'gratuito'
                          ? 'Nome, registro, especialidades, locais, agenda e contatos.'
                          : 'Também campanhas e cupons identificados como patrocinados. Nesta versão, apenas registra o interesse — nenhuma cobrança.'}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </Field>
          </FormCard>
        ) : null}

        {step === 4 ? (
          <FormCard title="Revisão e envio" description="Confira os dados. Seus dados de contato para a análise não são publicados.">
            <dl className="divide-y divide-line rounded-2xl border border-line text-sm">
              {[
                ['Profissional', `${d.full_name} · ${d.category ? CATEGORY_LABEL[d.category] : ''}`],
                ['Registro', `${isDoctor ? 'CRM' : d.council}-${d.council_uf} ${d.council_number}`],
                ['Especialidades', isDoctor ? (d.general ? 'Atendimento médico geral' : d.specs.map((s) => `${ref.specialtyById.get(s.id)?.name} (RQE ${s.rqe})`).join(', ')) : specialtyIds().map((id) => ref.specialtyById.get(id)?.name).join(', ')],
                ['Títulos', d.credentials.map((c) => `${c.title}${isDoctor && (c.kind === 'pos_graduacao' || c.kind === 'curso') ? ' — NÃO ESPECIALISTA' : ''}`).join('; ') || '—'],
                ['Municípios', d.municipality_ids.map((m) => ref.municipalityById.get(m)?.name).join(', ')],
                ['Locais', usedEsts.map((e) => e.name).join(', ') || '—'],
                ['Agenda', d.schedules.map((s) => `${ref.municipalityById.get(Number(s.municipality_id))?.name} · ${WEEKDAYS[Number(s.weekday)]}${s.start_time ? ` ${s.start_time}–${s.end_time}` : ''}`).join('; ') || '—'],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[120px_1fr] gap-3 px-4 py-2.5">
                  <dt className="text-navy-400">{k}</dt>
                  <dd className="min-w-0 break-words">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Seu nome (para a análise)" required error={errors.requester_name}>
                {(id, db, inv) => <Input id={id} aria-describedby={db} aria-invalid={inv} value={d.requester_name} onChange={(e) => set('requester_name', e.target.value)} autoComplete="name" />}
              </Field>
              <Field label="E-mail para retorno" required error={errors.requester_email}>
                {(id, db, inv) => <Input id={id} aria-describedby={db} aria-invalid={inv} type="email" value={d.requester_email} onChange={(e) => set('requester_email', e.target.value)} autoComplete="email" />}
              </Field>
            </div>
            <Field label="Telefone para retorno (opcional)">
              {(id) => <Input id={id} type="tel" value={d.requester_phone} onChange={(e) => set('requester_phone', e.target.value)} />}
            </Field>
            <Checkbox
              label="Autorizo a publicação dos meus dados profissionais no Perto Ponto após a validação."
              hint={
                <>
                  Dados tratados conforme a LGPD para divulgação profissional. Você pode pedir correção ou remoção a qualquer momento. Veja a <Link to="/privacidade" className="underline">política de privacidade</Link>.
                </>
              }
              checked={d.consent}
              onChange={(e) => set('consent', e.target.checked)}
            />
            {errors.consent ? <p role="alert" className="text-xs font-medium text-danger">{errors.consent}</p> : null}
            {serverError ? <Notice tone="error" title="Não foi possível enviar">{serverError}</Notice> : null}
            <p className="flex gap-2 text-xs text-navy-400">
              <Info className="mt-0.5 size-3.5 shrink-0" />
              Não envie dados de pacientes. Documentos comprobatórios serão solicitados pela equipe, se necessário.
            </p>
          </FormCard>
        ) : null}
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <Button variant="ghost" onClick={back} disabled={step === 0} icon={<ArrowLeft className="size-4" />}>
          Voltar
        </Button>
        {step < STEPS.length - 1 ? (
          <Button onClick={next}>
            Continuar <ArrowRight className="size-4" />
          </Button>
        ) : (
          <Button onClick={submit} disabled={sending} icon={<Send className="size-4" />}>
            {sending ? 'Enviando…' : 'Enviar para validação'}
          </Button>
        )}
      </div>
    </div>
  )
}
