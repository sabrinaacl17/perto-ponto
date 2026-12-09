import { lazy, Suspense, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, Crosshair, Info, MapPin, Send } from 'lucide-react'
import { FormCard, SubmitSuccess, type Errors } from '@/components/forms/Wizard'
import { MultiPick } from '@/components/forms/MultiPick'
import { Button } from '@/components/ui/Button'
import { Checkbox, ChipToggle, Field, Input, Select, Textarea } from '@/components/ui/Form'
import { Notice, Skeleton } from '@/components/ui/Feedback'
import { useGateway, useReferenceData } from '@/data/context'
import { MODALITY_LABEL } from '@/domain/labels'
import { geocodeAddress, OFFLINE } from '@/lib/external'
import { insideRoBounds, type LatLng } from '@/lib/geo'
import { municipalityAt } from '@/lib/ro-geo'
import { isHttpUrl, isValidCep, isValidCnes, isValidCnpj, isValidEmail, isValidPhone, onlyDigits } from '@/lib/validators'

const CoordinatePicker = lazy(() => import('@/components/map/CoordinatePicker').then((m) => ({ default: m.CoordinatePicker })))

interface Draft {
  name: string
  legal_name: string
  type_id: string
  cnes_code: string
  cnpj: string
  municipality_id: string
  address_street: string
  address_number: string
  address_district: string
  address_complement: string
  postal_code: string
  coords: LatLng | null
  phone: string
  whatsapp: string
  email: string
  website: string
  instagram: string
  opening_hours: string
  services: string
  description: string
  specialty_ids: number[]
  modality_slugs: string[]
  requester_name: string
  requester_email: string
  requester_phone: string
  consent: boolean
}

const EMPTY: Draft = {
  name: '', legal_name: '', type_id: '', cnes_code: '', cnpj: '', municipality_id: '', address_street: '', address_number: '',
  address_district: '', address_complement: '', postal_code: '', coords: null, phone: '', whatsapp: '', email: '', website: '',
  instagram: '', opening_hours: '', services: '', description: '', specialty_ids: [], modality_slugs: [],
  requester_name: '', requester_email: '', requester_phone: '', consent: false,
}

export function RegisterEstablishment() {
  const ref = useReferenceData()
  const gw = useGateway()
  const [d, setD] = useState<Draft>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [sending, setSending] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const [geo, setGeo] = useState<{ state: 'idle' | 'loading' | 'error' | 'ok'; msg?: string }>({ state: 'idle' })
  const [coordNote, setCoordNote] = useState<string | null>(null)
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }))

  const mun = d.municipality_id ? ref.municipalityById.get(Number(d.municipality_id)) : null
  const specialtyOptions = useMemo(
    () => ref.specialties.map((s) => ({ key: String(s.id), label: s.name, detail: s.kind === 'especialidade_medica' ? 'Especialidade médica' : s.kind === 'area_atuacao' ? 'Área de atuação' : s.kind === 'profissao' ? 'Profissão' : 'Serviço' })),
    [ref],
  )

  const pickCoords = async (p: LatLng) => {
    set('coords', p)
    setCoordNote(null)
    try {
      const at = await municipalityAt(p, ref.municipalities)
      if (at.municipalityId && !at.byNearest && d.municipality_id && at.municipalityId !== Number(d.municipality_id)) {
        setCoordNote(`Atenção: o ponto marcado fica em ${ref.municipalityById.get(at.municipalityId)?.name}, não em ${mun?.name}.`)
      }
    } catch {
      /* malha indisponível: segue sem conferência */
    }
  }

  const locate = async () => {
    if (!d.address_street.trim() || !mun) {
      setGeo({ state: 'error', msg: 'Preencha o município e a rua antes.' })
      return
    }
    setGeo({ state: 'loading' })
    try {
      const hits = await geocodeAddress(`${d.address_street} ${d.address_number}, ${d.address_district}, ${mun.name}`)
      const hit = hits.find((h) => insideRoBounds(h))
      if (!hit) {
        setGeo({ state: 'error', msg: 'Endereço não localizado. Clique no mapa para marcar a posição.' })
        return
      }
      await pickCoords({ lat: Number(hit.lat.toFixed(6)), lng: Number(hit.lng.toFixed(6)) })
      setGeo({ state: 'ok', msg: 'Posição sugerida pelo OpenStreetMap. Confira e ajuste no mapa se necessário.' })
    } catch (e) {
      setGeo({ state: 'error', msg: e instanceof Error ? e.message : 'Falha ao localizar.' })
    }
  }

  const validate = (): Errors => {
    const e: Errors = {}
    if (d.name.trim().length < 3) e.name = 'Informe o nome do estabelecimento.'
    if (!d.type_id) e.type_id = 'Escolha o tipo.'
    if (!d.municipality_id) e.municipality_id = 'Escolha o município.'
    if (d.cnes_code && !isValidCnes(d.cnes_code)) e.cnes_code = 'O código CNES tem 7 dígitos.'
    if (d.cnpj && !isValidCnpj(d.cnpj)) e.cnpj = 'CNPJ inválido (confira os dígitos).'
    if (d.postal_code && !isValidCep(d.postal_code)) e.postal_code = 'CEP com 8 dígitos.'
    if (!d.address_street.trim()) e.address_street = 'Informe a rua ou avenida.'
    if (d.phone && !isValidPhone(d.phone)) e.phone = 'Use DDD + número.'
    if (d.whatsapp && !isValidPhone(d.whatsapp)) e.whatsapp = 'Use DDD + número.'
    if (!d.phone && !d.whatsapp) e.phone = 'Informe ao menos um telefone ou WhatsApp.'
    if (d.email && !isValidEmail(d.email)) e.email = 'E-mail inválido.'
    if (!isHttpUrl(d.website)) e.website = 'Use um endereço completo, começando com https://'
    if (d.requester_name.trim().length < 3) e.requester_name = 'Informe seu nome.'
    if (!isValidEmail(d.requester_email)) e.requester_email = 'Informe um e-mail válido.'
    if (!d.consent) e.consent = 'É necessário autorizar a publicação.'
    return e
  }

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) {
      requestAnimationFrame(() => document.querySelector('[role="alert"]')?.scrollIntoView({ block: 'center', behavior: 'smooth' }))
      return
    }
    setSending(true)
    setServerError(null)
    const payload = {
      name: d.name.trim(),
      legal_name: d.legal_name.trim() || null,
      type_id: Number(d.type_id),
      cnes_code: d.cnes_code ? Number(onlyDigits(d.cnes_code)) : null,
      cnpj: onlyDigits(d.cnpj) || null,
      municipality_id: Number(d.municipality_id),
      address_street: d.address_street.trim(),
      address_number: d.address_number.trim() || null,
      address_district: d.address_district.trim() || null,
      address_complement: d.address_complement.trim() || null,
      postal_code: onlyDigits(d.postal_code) || null,
      lat: d.coords?.lat ?? null,
      lng: d.coords?.lng ?? null,
      phone: onlyDigits(d.phone) || null,
      whatsapp: onlyDigits(d.whatsapp) || null,
      email: d.email.trim() || null,
      website: d.website.trim() || null,
      instagram: d.instagram.trim() || null,
      opening_hours: d.opening_hours.trim() || null,
      services: d.services.split(/[\n;,]/).map((s) => s.trim()).filter(Boolean).slice(0, 30),
      description: d.description.trim() || null,
      specialty_ids: d.specialty_ids,
      modality_slugs: d.modality_slugs,
      requester: { name: d.requester_name.trim(), email: d.requester_email.trim(), phone: onlyDigits(d.requester_phone) || null },
      consent: true,
    }
    try {
      setDone(await gw.rpc<string>('pp_submit_establishment', { payload }))
      window.scrollTo({ top: 0 })
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Não foi possível enviar.')
    } finally {
      setSending(false)
    }
  }

  if (done) {
    return (
      <SubmitSuccess title="Estabelecimento enviado" protocol={done}>
        <p>O cadastro está <strong>pendente de validação</strong> e ainda não aparece no mapa.</p>
        <p>A equipe confere CNES/CNPJ e endereço antes de publicar. O retorno vai para {d.requester_email}.</p>
      </SubmitSuccess>
    )
  }

  const text = (k: keyof Draft, label: string, opts: { required?: boolean; hint?: string; type?: string; placeholder?: string; inputMode?: 'numeric' | 'tel' | 'email' | 'url'; max?: number } = {}) => (
    <Field label={label} required={opts.required} error={errors[k]} hint={opts.hint}>
      {(id, db, inv) => (
        <Input
          id={id}
          aria-describedby={db}
          aria-invalid={inv}
          type={opts.type}
          inputMode={opts.inputMode}
          placeholder={opts.placeholder}
          maxLength={opts.max ?? 200}
          value={d[k] as string}
          onChange={(e) => set(k, e.target.value as never)}
        />
      )}
    </Field>
  )

  return (
    <form onSubmit={submit} noValidate className="mx-auto w-full max-w-3xl space-y-6 px-4 pb-20 pt-8 sm:px-6">
      <div>
        <Link to="/cadastro" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-navy-500 hover:text-navy-900">
          <ArrowLeft className="size-4" /> Cadastros
        </Link>
        <h1 className="text-[26px] font-semibold leading-tight">Cadastro de estabelecimento</h1>
        <p className="mt-1 text-sm text-navy-400">Clínicas, consultórios, laboratórios, hospitais e unidades. Publicação após conferência da equipe.</p>
      </div>

      <Notice title="O estabelecimento já pode estar no Perto Ponto">
        Importamos os estabelecimentos públicos do CNES. Procure no <Link to="/mapa" className="underline">mapa</Link> antes; se ele já existir, use “Solicitar atualização” no perfil dele.
      </Notice>

      <FormCard title="Identificação">
        {text('name', 'Nome do estabelecimento', { required: true })}
        {text('legal_name', 'Razão social')}
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Tipo" required error={errors.type_id}>
            {(id, db, inv) => (
              <Select id={id} aria-describedby={db} aria-invalid={inv} value={d.type_id} onChange={(e) => set('type_id', e.target.value)}>
                <option value="">Selecione…</option>
                {ref.establishmentTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </Select>
            )}
          </Field>
          {text('cnes_code', 'Código CNES', { inputMode: 'numeric', max: 7, hint: '7 dígitos, se houver.' })}
          {text('cnpj', 'CNPJ', { inputMode: 'numeric', max: 18 })}
        </div>
      </FormCard>

      <FormCard title="Endereço e localização" description="A posição no mapa é usada para calcular distâncias. Marque o mais próximo possível da entrada.">
        <Field label="Município" required error={errors.municipality_id}>
          {(id, db, inv) => (
            <Select id={id} aria-describedby={db} aria-invalid={inv} value={d.municipality_id} onChange={(e) => setD((x) => ({ ...x, municipality_id: e.target.value, coords: null }))}>
              <option value="">Selecione…</option>
              {ref.municipalities.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </Select>
          )}
        </Field>
        <div className="grid gap-5 sm:grid-cols-[1fr_120px]">
          {text('address_street', 'Rua / avenida', { required: true })}
          {text('address_number', 'Número', { max: 20 })}
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          {text('address_district', 'Bairro')}
          {text('address_complement', 'Complemento')}
          {text('postal_code', 'CEP', { inputMode: 'numeric', max: 9 })}
        </div>
        {mun ? (
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-[13px] font-medium text-navy-800"><MapPin className="size-4 text-navy-400" /> Posição no mapa</p>
              {!OFFLINE ? (
                <Button size="sm" variant="outline" onClick={locate} disabled={geo.state === 'loading'} icon={<Crosshair className="size-4" />}>
                  {geo.state === 'loading' ? 'Localizando…' : 'Localizar pelo endereço'}
                </Button>
              ) : null}
            </div>
            <div className="h-72 overflow-hidden rounded-2xl border border-line bg-baby-100">
              <Suspense fallback={<Skeleton className="h-full rounded-none" />}>
                <CoordinatePicker value={d.coords} onChange={pickCoords} focus={{ lat: mun.lat, lng: mun.lng }} />
              </Suspense>
            </div>
            <p className="mt-2 text-xs text-navy-400">
              {d.coords ? `Marcado: ${d.coords.lat.toFixed(5)}, ${d.coords.lng.toFixed(5)}. Clique de novo para ajustar.` : 'Clique no mapa para marcar. Sem marcação, usaremos a sede do município (posição aproximada).'}
              {!OFFLINE ? ' “Localizar pelo endereço” envia o endereço digitado ao serviço público Nominatim (OpenStreetMap).' : ''}
            </p>
            {geo.msg ? <p className={geo.state === 'error' ? 'mt-1 text-xs font-medium text-danger' : 'mt-1 text-xs text-navy-600'}>{geo.msg}</p> : null}
            {coordNote ? <p className="mt-1 text-xs font-medium text-danger">{coordNote}</p> : null}
          </div>
        ) : null}
      </FormCard>

      <FormCard title="Contato e funcionamento" description="Dados públicos no perfil do estabelecimento.">
        <div className="grid gap-5 sm:grid-cols-2">
          {text('phone', 'Telefone', { type: 'tel', inputMode: 'tel', placeholder: '(69) 3000-0000' })}
          {text('whatsapp', 'WhatsApp', { type: 'tel', inputMode: 'tel' })}
          {text('email', 'E-mail', { type: 'email', inputMode: 'email' })}
          {text('website', 'Site', { type: 'url', inputMode: 'url', placeholder: 'https://' })}
          {text('instagram', 'Instagram', { placeholder: '@perfil' })}
          {text('opening_hours', 'Horário de funcionamento', { placeholder: 'Seg a sex, 7h–17h' })}
        </div>
        <Field label="Especialidades e serviços oferecidos">
          {() => (
            <MultiPick label="Buscar especialidade ou serviço" placeholder="Ex.: Cardiologia, Análises clínicas…" options={specialtyOptions} selected={d.specialty_ids.map(String)} onChange={(k) => set('specialty_ids', k.map(Number))} />
          )}
        </Field>
        <Field label="Outros serviços" hint="Separe por vírgula. Ex.: eletrocardiograma, coleta domiciliar.">
          {(id, db) => <Textarea id={id} aria-describedby={db} className="min-h-16" value={d.services} onChange={(e) => set('services', e.target.value)} maxLength={1000} />}
        </Field>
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
        <Field label="Descrição">
          {(id) => <Textarea id={id} value={d.description} onChange={(e) => set('description', e.target.value)} maxLength={1500} />}
        </Field>
      </FormCard>

      <FormCard title="Responsável pelo cadastro" description="Usado só para a análise; não é publicado.">
        <div className="grid gap-5 sm:grid-cols-2">
          {text('requester_name', 'Seu nome', { required: true })}
          {text('requester_email', 'E-mail para retorno', { required: true, type: 'email', inputMode: 'email' })}
        </div>
        {text('requester_phone', 'Telefone para retorno', { type: 'tel', inputMode: 'tel' })}
        <Checkbox
          label="Declaro ser responsável ou autorizado(a) pelo estabelecimento e autorizo a publicação destes dados após a validação."
          hint={<>Tratamento conforme a LGPD. Veja a <Link to="/privacidade" className="underline">política de privacidade</Link>.</>}
          checked={d.consent}
          onChange={(e) => set('consent', e.target.checked)}
        />
        {errors.consent ? <p role="alert" className="text-xs font-medium text-danger">{errors.consent}</p> : null}
        {serverError ? <Notice tone="error" title="Não foi possível enviar">{serverError}</Notice> : null}
        <p className="flex gap-2 text-xs text-navy-400">
          <Info className="mt-0.5 size-3.5 shrink-0" /> Não inclua dados de pacientes.
        </p>
      </FormCard>

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={sending} icon={<Send className="size-4" />}>
          {sending ? 'Enviando…' : 'Enviar para validação'}
        </Button>
      </div>
    </form>
  )
}
