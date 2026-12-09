import { lazy, Suspense, useMemo, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Crosshair, ExternalLink } from 'lucide-react'
import { useAuth } from '@/auth/AuthContext'
import { useGateway, useReferenceData } from '@/data/context'
import type { EstablishmentCard, VerificationStatus } from '@/domain/types'
import { MODALITY_LABEL, VERIFICATION_LABEL, professionalName } from '@/domain/labels'
import { MultiPick } from '@/components/forms/MultiPick'
import { Badge } from '@/components/ui/Badge'
import { Button, ButtonLink, ExternalButton } from '@/components/ui/Button'
import { Checkbox, ChipToggle, Field, Input, Select, Textarea } from '@/components/ui/Form'
import { Notice, Skeleton, Spinner } from '@/components/ui/Feedback'
import { geocodeAddress, OFFLINE } from '@/lib/external'
import { insideRoBounds, type LatLng } from '@/lib/geo'
import { municipalityAt } from '@/lib/ro-geo'
import { cnesHref } from '@/lib/links'
import { formatDate, formatDateTime } from '@/lib/format'
import { isHttpUrl, isValidCep, isValidCnes, isValidCnpj, isValidEmail, isValidPhone, onlyDigits } from '@/lib/validators'
import { OriginBadge, StatusBadge, useAdminAction } from '../ui'
import { diffKeys, useAdminEstablishment, useAuditFor, useStaffNames, useVerificationRecords } from '../data'
import { coordLabel } from './Establishments'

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
  specialty_ids: string[]
  modality_slugs: string[]
  verification_status: VerificationStatus
  is_published: boolean
}

function fromCard(e: EstablishmentCard | null): Draft {
  return {
    name: e?.name ?? '', legal_name: e?.legal_name ?? '', type_id: e ? String(e.type_id) : '', cnes_code: e?.cnes_code ? String(e.cnes_code) : '',
    cnpj: e?.cnpj ?? '', municipality_id: e ? String(e.municipality_id) : '', address_street: e?.address_street ?? '',
    address_number: e?.address_number ?? '', address_district: e?.address_district ?? '', address_complement: e?.address_complement ?? '',
    postal_code: e?.postal_code ?? '', coords: e?.lat != null && e.lng != null ? { lat: e.lat, lng: e.lng } : null,
    phone: e?.phone ?? '', whatsapp: e?.whatsapp ?? '', email: e?.email ?? '', website: e?.website ?? '', instagram: e?.instagram ?? '',
    opening_hours: e?.opening_hours ?? '', services: (e?.services ?? []).join('\n'), description: e?.description ?? '',
    specialty_ids: (e?.specialty_ids ?? []).map(String), modality_slugs: e?.modalities ?? [],
    verification_status: e?.verification_status ?? 'pendente', is_published: e?.is_published ?? false,
  }
}

export function EstablishmentAdmin() {
  const { id } = useParams()
  const isNew = id === 'novo'
  const q = useAdminEstablishment(isNew ? undefined : id)
  if (!isNew && q.isLoading) return <div className="grid place-items-center py-24"><Spinner /></div>
  if (q.isError) return <Notice tone="error">{(q.error as Error).message}</Notice>
  const e = isNew ? null : q.data
  if (!isNew && !e) return <div><BackLink /><Notice tone="warning">Estabelecimento não encontrado.</Notice></div>
  return <EstablishmentForm key={e?.updated_at ?? 'novo'} e={e ?? null} />
}

function BackLink() {
  return (
    <Link to="/admin/estabelecimentos" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-navy-500 hover:text-navy-900">
      <ArrowLeft className="size-4" /> Estabelecimentos
    </Link>
  )
}

function EstablishmentForm({ e }: { e: EstablishmentCard | null }) {
  const ref = useReferenceData()
  const gw = useGateway()
  const navigate = useNavigate()
  const [d, setD] = useState<Draft>(() => fromCard(e))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [geo, setGeo] = useState<{ state: 'idle' | 'loading' | 'error' | 'ok'; msg?: string }>({ state: 'idle' })
  const [coordNote, setCoordNote] = useState<string | null>(null)
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }))
  const mun = d.municipality_id ? ref.municipalityById.get(Number(d.municipality_id)) : null
  const specialtyOptions = useMemo(() => ref.specialties.map((s) => ({ key: String(s.id), label: s.name })), [ref])

  const pickCoords = async (p: LatLng) => {
    set('coords', p)
    setCoordNote(null)
    try {
      const at = await municipalityAt(p, ref.municipalities)
      if (at.municipalityId && !at.byNearest && mun && at.municipalityId !== mun.id) {
        setCoordNote(`Atenção: o ponto fica em ${ref.municipalityById.get(at.municipalityId)?.name}, não em ${mun.name}.`)
      }
    } catch {
      /* sem malha: segue */
    }
  }

  const locate = async () => {
    if (!d.address_street.trim() || !mun) return setGeo({ state: 'error', msg: 'Preencha o município e a rua antes.' })
    setGeo({ state: 'loading' })
    try {
      const hits = await geocodeAddress(`${d.address_street} ${d.address_number}, ${d.address_district}, ${mun.name}`)
      const hit = hits.find((h) => insideRoBounds(h))
      if (!hit) return setGeo({ state: 'error', msg: 'Endereço não localizado. Marque no mapa.' })
      await pickCoords({ lat: Number(hit.lat.toFixed(6)), lng: Number(hit.lng.toFixed(6)) })
      setGeo({ state: 'ok', msg: 'Posição sugerida pelo OpenStreetMap. Confira no mapa.' })
    } catch (err) {
      setGeo({ state: 'error', msg: err instanceof Error ? err.message : 'Falha ao localizar.' })
    }
  }

  const validate = () => {
    const x: Record<string, string> = {}
    if (d.name.trim().length < 3) x.name = 'Informe o nome.'
    if (!d.type_id) x.type_id = 'Escolha o tipo.'
    if (!d.municipality_id) x.municipality_id = 'Escolha o município.'
    if (d.cnes_code && !isValidCnes(d.cnes_code)) x.cnes_code = 'O CNES tem 7 dígitos.'
    if (d.cnpj && !isValidCnpj(d.cnpj)) x.cnpj = 'CNPJ inválido.'
    if (d.postal_code && !isValidCep(d.postal_code)) x.postal_code = 'CEP com 8 dígitos.'
    if (d.phone && !isValidPhone(d.phone)) x.phone = 'Use DDD + número.'
    if (d.whatsapp && !isValidPhone(d.whatsapp)) x.whatsapp = 'Use DDD + número.'
    if (d.email && !isValidEmail(d.email)) x.email = 'E-mail inválido.'
    if (!isHttpUrl(d.website)) x.website = 'Use um endereço completo (https://).'
    return x
  }

  const save = useAdminAction(
    () =>
      gw.rpc<string>('pp_admin_save_establishment', {
        payload: {
          id: e?.id ?? null,
          name: d.name.trim(),
          legal_name: d.legal_name.trim() || null,
          type_id: Number(d.type_id),
          cnes_code: d.cnes_code ? Number(onlyDigits(d.cnes_code)) : null,
          cnpj: onlyDigits(d.cnpj) || null,
          municipality_id: Number(d.municipality_id),
          address_street: d.address_street.trim() || null,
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
          services: d.services.split('\n').map((s) => s.trim()).filter(Boolean),
          description: d.description.trim() || null,
          specialty_ids: d.specialty_ids.map(Number),
          modality_slugs: d.modality_slugs,
          verification_status: d.verification_status,
          is_published: d.is_published,
        },
      }),
    e ? 'Estabelecimento salvo' : 'Estabelecimento cadastrado',
  )
  const submit = () => {
    const x = validate()
    setErrors(x)
    if (Object.keys(x).length) return
    save.mutate(undefined, { onSuccess: (nid) => { if (!e) navigate(`/admin/estabelecimentos/${nid}`, { replace: true }) } })
  }

  const text = (k: keyof Draft, label: string, opts: { required?: boolean; hint?: string; type?: string; className?: string } = {}) => (
    <Field label={label} required={opts.required} hint={opts.hint} error={errors[k]} className={opts.className}>
      {(id, desc, inv) => <Input id={id} aria-describedby={desc} aria-invalid={inv} type={opts.type ?? 'text'} value={d[k] as string} onChange={(ev) => set(k, ev.target.value as never)} />}
    </Field>
  )

  return (
    <div>
      <BackLink />
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          {e ? (
            <div className="mb-2 flex flex-wrap gap-1.5">
              <OriginBadge origin={e.data_origin} />
              <StatusBadge status={e.verification_status} />
              {e.is_published ? <Badge tone="solid">Publicado</Badge> : <Badge tone="outline">Não publicado</Badge>}
            </div>
          ) : null}
          <h1 className="text-[22px] font-semibold leading-tight">{e ? e.name : 'Novo estabelecimento'}</h1>
          {e ? <p className="mt-1 text-sm text-navy-500">{e.type_name} · {ref.municipalityById.get(e.municipality_id)?.name}{e.source_updated_at ? ` · CNES atualizado em ${formatDate(e.source_updated_at)}` : ''}</p> : null}
        </div>
        {e?.is_published ? <ButtonLink to={`/estabelecimento/${e.id}`} target="_blank" variant="outline" icon={<ExternalLink className="size-4" />}>Página pública</ButtonLink> : null}
      </header>

      <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <Block title="Identificação">
            <div className="grid gap-4 sm:grid-cols-2">
              {text('name', 'Nome fantasia', { required: true, className: 'sm:col-span-2' })}
              {text('legal_name', 'Razão social', { className: 'sm:col-span-2' })}
              <Field label="Tipo" required error={errors.type_id}>
                {(id, desc, inv) => (
                  <Select id={id} aria-describedby={desc} aria-invalid={inv} value={d.type_id} onChange={(ev) => set('type_id', ev.target.value)}>
                    <option value="">Escolha…</option>
                    {ref.establishmentTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </Select>
                )}
              </Field>
              {text('cnes_code', 'CNES')}
              {text('cnpj', 'CNPJ')}
            </div>
          </Block>
          <Block title="Endereço e posição">
            <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
              <Field label="Município" required error={errors.municipality_id} className="sm:col-span-2">
                {(id, desc, inv) => (
                  <Select id={id} aria-describedby={desc} aria-invalid={inv} value={d.municipality_id} onChange={(ev) => set('municipality_id', ev.target.value)}>
                    <option value="">Escolha…</option>
                    {ref.municipalities.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </Select>
                )}
              </Field>
              {text('address_street', 'Rua / avenida')}
              {text('address_number', 'Número')}
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {text('address_district', 'Bairro')}
              {text('address_complement', 'Complemento')}
              {text('postal_code', 'CEP')}
            </div>
            {mun ? (
              <div className="mt-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[13px] font-medium">Posição no mapa · <span className="font-normal text-navy-500">{d.coords ? `${d.coords.lat.toFixed(5)}, ${d.coords.lng.toFixed(5)}` : 'não marcada'}</span></p>
                  <div className="flex gap-2">
                    {d.coords ? <Button size="sm" variant="ghost" onClick={() => set('coords', null)}>Remover posição</Button> : null}
                    {!OFFLINE ? <Button size="sm" variant="outline" icon={<Crosshair className="size-4" />} disabled={geo.state === 'loading'} onClick={locate}>Localizar pelo endereço</Button> : null}
                  </div>
                </div>
                <div className="h-72 overflow-hidden rounded-2xl border border-line bg-baby-100">
                  <Suspense fallback={<Skeleton className="h-full rounded-none" />}>
                    <CoordinatePicker value={d.coords} onChange={pickCoords} focus={d.coords ?? { lat: mun.lat, lng: mun.lng }} />
                  </Suspense>
                </div>
                <p className="mt-2 text-xs text-navy-400">
                  Clique no mapa para marcar ou ajustar. Origem atual: {e ? coordLabel(e.lat, e.coord_source) : '—'}.
                  {!OFFLINE ? ' “Localizar pelo endereço” envia o endereço ao Nominatim (OpenStreetMap).' : ''}
                </p>
                {geo.msg ? <p className={geo.state === 'error' ? 'mt-1 text-xs font-medium text-danger' : 'mt-1 text-xs text-navy-600'}>{geo.msg}</p> : null}
                {coordNote ? <p className="mt-1 text-xs font-medium text-danger">{coordNote}</p> : null}
              </div>
            ) : null}
          </Block>
          <Block title="Contato, funcionamento e serviços">
            <div className="grid gap-4 sm:grid-cols-2">
              {text('phone', 'Telefone', { type: 'tel' })}
              {text('whatsapp', 'WhatsApp', { type: 'tel' })}
              {text('email', 'E-mail', { type: 'email' })}
              {text('website', 'Site')}
              {text('instagram', 'Instagram')}
              {text('opening_hours', 'Horário de funcionamento')}
            </div>
            <div className="mt-4 space-y-4">
              <MultiPick label="Especialidades e serviços" options={specialtyOptions} selected={d.specialty_ids} onChange={(k) => set('specialty_ids', k)} />
              <div className="flex flex-wrap gap-2">
                {ref.modalities.map((m) => (
                  <ChipToggle key={m.slug} selected={d.modality_slugs.includes(m.slug)} onClick={() => set('modality_slugs', d.modality_slugs.includes(m.slug) ? d.modality_slugs.filter((x) => x !== m.slug) : [...d.modality_slugs, m.slug])}>
                    {MODALITY_LABEL[m.slug] ?? m.name}
                  </ChipToggle>
                ))}
              </div>
              <Field label="Outros serviços" hint="Um por linha.">
                {(id, desc) => <Textarea id={id} aria-describedby={desc} value={d.services} onChange={(ev) => set('services', ev.target.value)} />}
              </Field>
              <Field label="Descrição">
                {(id) => <Textarea id={id} maxLength={1500} value={d.description} onChange={(ev) => set('description', ev.target.value)} />}
              </Field>
            </div>
          </Block>
        </div>

        <div className="space-y-5">
          <Block title="Situação e publicação">
            <div className="space-y-4">
              <Field label="Situação">
                {(id) => (
                  <Select id={id} value={d.verification_status} onChange={(ev) => set('verification_status', ev.target.value as VerificationStatus)}>
                    {Object.entries(VERIFICATION_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </Select>
                )}
              </Field>
              <Checkbox
                label="Publicar no site e no mapa"
                hint={e?.data_origin === 'importado_cnes' ? 'Dados do CNES aparecem como públicos “não validados pela equipe” até a situação ser Validado.' : undefined}
                checked={d.is_published}
                onChange={(ev) => set('is_published', ev.target.checked)}
              />
              {Object.keys(errors).length ? <Notice tone="error">Revise os campos destacados.</Notice> : null}
              <Button className="w-full" loading={save.isPending} onClick={submit}>{e ? 'Salvar alterações' : 'Cadastrar estabelecimento'}</Button>
            </div>
          </Block>
          {e ? <VerifyCard e={e} /> : null}
          {e ? <LinkedProfessionals id={e.id} /> : null}
          {e ? <History e={e} /> : null}
        </div>
      </div>
    </div>
  )
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-4 sm:p-5">
      <h2 className="mb-4 text-[15px] font-semibold">{title}</h2>
      {children}
    </section>
  )
}

const CHECKS: [string, string][] = [['cnes', 'CNES'], ['cnpj', 'CNPJ'], ['endereco', 'Endereço'], ['contato', 'Contato']]

function VerifyCard({ e }: { e: EstablishmentCard }) {
  const gw = useGateway()
  const { user } = useAuth()
  const [check, setCheck] = useState('cnes')
  const [notes, setNotes] = useState('')
  const add = useAdminAction(
    (result: 'aprovado' | 'reprovado' | 'inconclusivo') =>
      gw.insert('verification_records', {
        entity_type: 'establishment', entity_id: e.id, check_type: check, result,
        method: check === 'cnes' ? 'consulta_cnes' : 'revisao_administrativa', notes: notes.trim() || null, checked_by: user?.id ?? null,
      }),
    'Conferência registrada',
  )
  return (
    <Block title="Conferências">
      <div className="space-y-3">
        <Field label="O que foi conferido">
          {(id) => <Select id={id} value={check} onChange={(ev) => setCheck(ev.target.value)}>{CHECKS.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>}
        </Field>
        <Field label="Observação">{(id) => <Input id={id} maxLength={1000} value={notes} onChange={(ev) => setNotes(ev.target.value)} />}</Field>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" disabled={add.isPending} onClick={() => add.mutate('aprovado', { onSuccess: () => setNotes('') })}>Conferido</Button>
          <Button size="sm" variant="outline" disabled={add.isPending} onClick={() => add.mutate('inconclusivo', { onSuccess: () => setNotes('') })}>Inconclusivo</Button>
          <Button size="sm" variant="danger" disabled={add.isPending} onClick={() => add.mutate('reprovado', { onSuccess: () => setNotes('') })}>Divergente</Button>
        </div>
        {e.cnes_code ? <ExternalButton href={cnesHref(e.cnes_code)} size="sm" icon={<ExternalLink className="size-3.5" />}>Consultar no CNES</ExternalButton> : null}
      </div>
    </Block>
  )
}

function LinkedProfessionals({ id }: { id: string }) {
  const gw = useGateway()
  const q = useQuery({
    queryKey: ['admin', 'est-professionals', id],
    queryFn: async () => {
      const links = await gw.select<{ professional_id: string }>('professional_establishments', { columns: ['professional_id'], filters: [{ col: 'establishment_id', op: 'eq', value: id }] })
      const ids = links.rows.map((r) => r.professional_id)
      if (!ids.length) return []
      return (await gw.select<{ id: string; full_name: string; display_name: string | null; verification_status: VerificationStatus }>('v_professional_cards', {
        columns: ['id', 'full_name', 'display_name', 'verification_status'], filters: [{ col: 'id', op: 'in', value: ids }], order: [{ col: 'full_name' }],
      })).rows
    },
  })
  return (
    <Block title="Profissionais vinculados">
      {q.data?.length ? (
        <ul className="space-y-1.5 text-sm">
          {q.data.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-2">
              <Link to={`/admin/profissionais/${p.id}`} className="underline-offset-2 hover:underline">{professionalName(p)}</Link>
              <StatusBadge status={p.verification_status} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-navy-400">Nenhum profissional vinculado.</p>
      )}
    </Block>
  )
}

function History({ e }: { e: EstablishmentCard }) {
  const records = useVerificationRecords([e.id])
  const audit = useAuditFor('establishments', e.id)
  const staff = useStaffNames()
  return (
    <Block title="Histórico">
      <ol className="space-y-2.5 text-[13px]">
        {(records.data ?? []).map((r) => (
          <li key={r.id}>
            <p><span className="font-medium">Conferência {r.check_type.toUpperCase()}</span>: {r.result}</p>
            <p className="text-xs text-navy-400">{formatDateTime(r.checked_at)}{r.checked_by ? ` · ${staff.data?.get(r.checked_by) ?? 'equipe'}` : ''}{r.notes ? ` · “${r.notes}”` : ''}</p>
          </li>
        ))}
        {(audit.data ?? []).map((a) => {
          const f = diffKeys(a.old_data, a.new_data)
          return (
            <li key={`a${a.id}`}>
              <p><span className="font-medium">{a.action === 'INSERT' ? 'Criado' : a.action === 'DELETE' ? 'Removido' : 'Alterado'}</span>{a.action === 'UPDATE' && f.length ? <span className="text-navy-500"> · {f.slice(0, 4).join(', ')}</span> : null}</p>
              <p className="text-xs text-navy-400">{formatDateTime(a.occurred_at)} · {a.actor_label ?? 'importação / cadastro público'}</p>
            </li>
          )
        })}
        {!records.data?.length && !audit.data?.length ? <li className="text-navy-400">Sem registros.</li> : null}
      </ol>
    </Block>
  )
}
