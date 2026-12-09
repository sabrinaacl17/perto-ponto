// Campanhas, cupons e anúncios. Sempre identificados como publicidade;
// nunca alteram ordem de resultados, validação ou selo de conferência.
import { useEffect, useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Building2, Megaphone, Pencil, Plus, Stethoscope, Ticket, Trash2 } from 'lucide-react'
import { useGateway, useReferenceData } from '@/data/context'
import type { Advertisement, Campaign, Coupon } from '@/domain/types'
import { professionalName } from '@/domain/labels'
import { Combobox } from '@/components/ui/Combobox'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Checkbox, Field, Input, Select, Textarea } from '@/components/ui/Form'
import { EmptyState, Notice, Spinner } from '@/components/ui/Feedback'
import { Sheet } from '@/components/ui/Sheet'
import { formatCurrency, formatDate, formatNumber } from '@/lib/format'
import { isHttpUrl } from '@/lib/validators'
import { cn } from '@/lib/cn'
import { AdminHeader, ConfirmButton, OriginBadge, Table, Td, Th, useAdminAction } from '../ui'

type Tab = 'campanhas' | 'cupons' | 'anuncios'
const today = () => new Date().toISOString().slice(0, 10)
const PLACEMENT_LABEL: Record<Advertisement['placement'], string> = {
  home_destaque: 'Página inicial (destaque)',
  resultados_topo: 'Resultados (topo)',
  resultados_lateral: 'Resultados (lateral)',
  perfil: 'Perfil de profissional/estabelecimento',
}
const CAMPAIGN_STATUS: Record<Campaign['status'], string> = { rascunho: 'Rascunho', ativa: 'Ativa', pausada: 'Pausada', encerrada: 'Encerrada' }

export function Commerce() {
  const [tab, setTab] = useState<Tab>('campanhas')
  return (
    <div>
      <AdminHeader
        title="Campanhas e anúncios"
        description="Tudo aqui aparece no site com o selo “Patrocinado” ou “Publicidade”. Pagamento nunca altera a ordem dos resultados, a validação ou a conferência de registro."
      />
      <div role="tablist" aria-label="Tipo" className="mb-5 inline-flex rounded-xl border border-line bg-white p-1">
        {([['campanhas', 'Campanhas', Megaphone], ['cupons', 'Cupons', Ticket], ['anuncios', 'Anúncios', Building2]] as const).map(([k, label, Icon]) => (
          <button
            key={k}
            role="tab"
            type="button"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={cn('inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-sm font-medium', tab === k ? 'bg-navy-900 text-white' : 'text-navy-600 hover:bg-baby-50')}
          >
            <Icon className="size-4" aria-hidden /> {label}
          </button>
        ))}
      </div>
      <Notice tone="info" className="mb-5">
        Antes de ativar, confira se a peça segue a Resolução CFM nº 2.336/2023 (ou o código de ética do conselho do anunciante): identificação do responsável
        técnico, sem promessa de resultado, sem antes e depois, sem sensacionalismo. Cupons e descontos de serviços de saúde exigem essa revisão.
      </Notice>
      {tab === 'campanhas' ? <Campaigns /> : tab === 'cupons' ? <Coupons /> : <Ads />}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Seleção de estabelecimento / profissional por busca
// ---------------------------------------------------------------------------
type Picked = { id: string; label: string } | null

function EntityPicker({ kind, value, onChange, label, error }: { kind: 'establishment' | 'professional'; value: Picked; onChange: (v: Picked) => void; label: string; error?: string }) {
  const gw = useGateway()
  const ref = useReferenceData()
  const [text, setText] = useState('')
  const [debounced, setDebounced] = useState('')
  useEffect(() => {
    const t = setTimeout(() => setDebounced(text.trim()), 250)
    return () => clearTimeout(t)
  }, [text])
  const q = useQuery({
    queryKey: ['admin', 'entity-picker', kind, debounced],
    enabled: debounced.length >= 2,
    queryFn: async () => {
      if (kind === 'establishment') {
        return (await gw.select<{ id: string; name: string; municipality_id: number; type_name: string }>('v_establishment_cards', {
          columns: ['id', 'name', 'municipality_id', 'type_name'], filters: [{ col: ['name', 'cnes_code'], op: 'search', value: debounced }], limit: 10, order: [{ col: 'name' }],
        })).rows.map((e) => ({ key: e.id, label: e.name, detail: `${e.type_name} · ${ref.municipalityById.get(e.municipality_id)?.name ?? ''}` }))
      }
      return (await gw.select<{ id: string; full_name: string; display_name: string | null; council_number: string | null }>('v_professional_cards', {
        columns: ['id', 'full_name', 'display_name', 'council_number'], filters: [{ col: ['full_name', 'display_name', 'council_number'], op: 'search', value: debounced }], limit: 10, order: [{ col: 'full_name' }],
      })).rows.map((p) => ({ key: p.id, label: professionalName(p), detail: p.council_number ? `Registro ${p.council_number}` : undefined }))
    },
  })
  if (value) {
    return (
      <div>
        <p className="mb-1.5 text-[13px] font-medium text-navy-800">{label}</p>
        <div className="flex h-11 items-center justify-between gap-2 rounded-xl border border-line bg-baby-50 px-3.5 text-sm">
          <span className="truncate">{value.label}</span>
          <button type="button" className="text-xs font-medium text-navy-600 underline" onClick={() => onChange(null)}>Trocar</button>
        </div>
      </div>
    )
  }
  return (
    <div>
      <p aria-hidden className="mb-1.5 text-[13px] font-medium text-navy-800">{label}</p>
      <Combobox
        label={label}
        value={text}
        onValueChange={setText}
        items={q.data ?? []}
        onSelect={(i) => { onChange({ id: i.key, label: i.label }); setText('') }}
        placeholder="Digite ao menos 2 letras"
        leftIcon={kind === 'establishment' ? <Building2 className="size-4" /> : <Stethoscope className="size-4" />}
        emptyHint={debounced.length < 2 ? 'Digite para buscar.' : q.isFetching ? 'Buscando…' : 'Nada encontrado.'}
      />
      {error ? <p role="alert" className="mt-1.5 text-xs font-medium text-danger">{error}</p> : null}
    </div>
  )
}

function useNames(estIds: string[], profIds: string[]) {
  const gw = useGateway()
  return useQuery({
    queryKey: ['admin', 'commerce-names', [...estIds].sort(), [...profIds].sort()],
    queryFn: async () => {
      const [e, p] = await Promise.all([
        estIds.length ? gw.select<{ id: string; name: string }>('v_establishment_cards', { columns: ['id', 'name'], filters: [{ col: 'id', op: 'in', value: estIds }] }) : Promise.resolve({ rows: [] }),
        profIds.length ? gw.select<{ id: string; full_name: string; display_name: string | null }>('v_professional_cards', { columns: ['id', 'full_name', 'display_name'], filters: [{ col: 'id', op: 'in', value: profIds }] }) : Promise.resolve({ rows: [] }),
      ])
      return new Map<string, string>([...e.rows.map((x) => [x.id, x.name] as const), ...p.rows.map((x) => [x.id, professionalName(x)] as const)])
    },
  })
}

function Period({ from, to }: { from: string; to: string }) {
  const t = today()
  const state = t < from ? 'futura' : t > to ? 'encerrada' : 'vigente'
  return (
    <span className="whitespace-nowrap">
      {formatDate(from)} – {formatDate(to)}
      <span className="block text-xs text-navy-400">{state === 'vigente' ? 'em vigor' : state === 'futura' ? 'ainda não começou' : 'período encerrado'}</span>
    </span>
  )
}

function FormSheet({ open, title, onClose, onSave, busy, children }: { open: boolean; title: string; onClose: () => void; onSave: () => void; busy: boolean; children: ReactNode }) {
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={title}
      className="sm:w-[560px]"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button loading={busy} onClick={onSave}>Salvar</Button>
        </div>
      }
    >
      <div className="space-y-4">{children}</div>
    </Sheet>
  )
}

// ---------------------------------------------------------------------------
// Campanhas
// ---------------------------------------------------------------------------
function Campaigns() {
  const gw = useGateway()
  const ref = useReferenceData()
  const [editing, setEditing] = useState<Campaign | 'new' | null>(null)
  const q = useQuery({ queryKey: ['admin', 'campaigns'], queryFn: async () => (await gw.select<Campaign>('campaigns', { order: [{ col: 'ends_at', asc: false }] })).rows })
  const rows = q.data ?? []
  const names = useNames(rows.map((c) => c.establishment_id).filter(Boolean) as string[], rows.map((c) => c.professional_id).filter(Boolean) as string[])
  const remove = useAdminAction((id: string) => gw.remove('campaigns', { id }), 'Campanha removida')
  return (
    <section>
      <div className="mb-3 flex justify-end"><Button icon={<Plus className="size-4" />} onClick={() => setEditing('new')}>Nova campanha</Button></div>
      {q.isLoading ? <Spinner /> : rows.length === 0 ? (
        <EmptyState icon={<Megaphone className="size-6" />} title="Nenhuma campanha">Campanhas de saúde aparecem na página inicial enquanto estiverem ativas e no período.</EmptyState>
      ) : (
        <Table head={<tr><Th>Campanha</Th><Th>Responsável</Th><Th>Período</Th><Th>Situação</Th><Th>Origem</Th><Th><span className="sr-only">Ações</span></Th></tr>}>
          {rows.map((c) => (
            <tr key={c.id}>
              <Td>
                <p className="font-medium">{c.title}</p>
                <p className="text-xs text-navy-400">
                  {[c.specialty_id ? ref.specialtyById.get(c.specialty_id)?.name : null, c.municipality_id ? ref.municipalityById.get(c.municipality_id)?.name : 'Todo o estado'].filter(Boolean).join(' · ')}
                </p>
              </Td>
              <Td>{names.data?.get(c.establishment_id ?? c.professional_id ?? '') ?? '—'}</Td>
              <Td><Period from={c.starts_at} to={c.ends_at} /></Td>
              <Td>
                <div className="flex flex-wrap gap-1">
                  <Badge tone={c.status === 'ativa' ? 'navy' : 'muted'}>{CAMPAIGN_STATUS[c.status]}</Badge>
                  {c.is_sponsored ? <Badge tone="outline">Patrocinado</Badge> : null}
                </div>
              </Td>
              <Td><OriginBadge origin={c.data_origin} /></Td>
              <Td className="whitespace-nowrap text-right">
                <Button size="sm" variant="ghost" icon={<Pencil className="size-4" />} onClick={() => setEditing(c)}>Editar</Button>
                <ConfirmButton
                  label="Remover"
                  icon={<Trash2 className="size-4" />}
                  title="Remover campanha?"
                  body={`A campanha “${c.title}” e os cupons ligados a ela serão removidos. A ação fica registrada no histórico.`}
                  confirmLabel="Remover"
                  onConfirm={() => remove.mutateAsync(c.id)}
                />
              </Td>
            </tr>
          ))}
        </Table>
      )}
      {editing ? <CampaignForm campaign={editing === 'new' ? null : editing} ownerName={editing !== 'new' ? names.data?.get(editing.establishment_id ?? editing.professional_id ?? '') : undefined} onClose={() => setEditing(null)} /> : null}
    </section>
  )
}

function CampaignForm({ campaign: c, ownerName, onClose }: { campaign: Campaign | null; ownerName?: string; onClose: () => void }) {
  const gw = useGateway()
  const ref = useReferenceData()
  const [ownerKind, setOwnerKind] = useState<'establishment' | 'professional'>(c?.professional_id ? 'professional' : 'establishment')
  const [owner, setOwner] = useState<Picked>(c ? { id: (c.establishment_id ?? c.professional_id) as string, label: ownerName ?? 'Selecionado' } : null)
  const [f, setF] = useState({
    title: c?.title ?? '', description: c?.description ?? '', specialty_id: c?.specialty_id ? String(c.specialty_id) : '',
    municipality_id: c?.municipality_id ? String(c.municipality_id) : '', starts_at: c?.starts_at ?? today(), ends_at: c?.ends_at ?? '',
    status: c?.status ?? 'rascunho', is_sponsored: c?.is_sponsored ?? true, cta_url: c?.cta_url ?? '', responsible_note: c?.responsible_note ?? '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = (k: keyof typeof f, v: string | boolean) => setF((x) => ({ ...x, [k]: v }))
  const save = useAdminAction(async () => {
    const row = {
      title: f.title.trim(), description: f.description.trim(),
      establishment_id: ownerKind === 'establishment' ? owner?.id : null, professional_id: ownerKind === 'professional' ? owner?.id : null,
      specialty_id: f.specialty_id ? Number(f.specialty_id) : null, municipality_id: f.municipality_id ? Number(f.municipality_id) : null,
      starts_at: f.starts_at, ends_at: f.ends_at, status: f.status, is_sponsored: f.is_sponsored,
      cta_url: f.cta_url.trim() || null, responsible_note: f.responsible_note.trim() || null,
    }
    return c ? gw.update('campaigns', { id: c.id }, row) : gw.insert('campaigns', row)
  }, 'Campanha salva')
  const submit = () => {
    const e: Record<string, string> = {}
    if (f.title.trim().length < 5) e.title = 'Informe o título.'
    if (f.description.trim().length < 20) e.description = 'Descreva a campanha (mín. 20 caracteres).'
    if (!owner) e.owner = 'Escolha o responsável pela campanha.'
    if (!f.starts_at || !f.ends_at) e.ends_at = 'Informe o período.'
    else if (f.ends_at < f.starts_at) e.ends_at = 'O fim deve ser depois do início.'
    if (!isHttpUrl(f.cta_url)) e.cta_url = 'Use um endereço https://'
    if (f.status === 'ativa' && f.responsible_note.trim().length < 5) e.responsible_note = 'Informe o responsável técnico antes de ativar.'
    setErrors(e)
    if (!Object.keys(e).length) save.mutate(undefined, { onSuccess: onClose })
  }
  return (
    <FormSheet open title={c ? 'Editar campanha' : 'Nova campanha'} onClose={onClose} onSave={submit} busy={save.isPending}>
      <Field label="Título" required error={errors.title}>{(id, d, inv) => <Input id={id} aria-describedby={d} aria-invalid={inv} maxLength={120} value={f.title} onChange={(e) => set('title', e.target.value)} />}</Field>
      <Field label="Descrição" required error={errors.description} hint="Informativa, sem promessa de resultado.">
        {(id, d, inv) => <Textarea id={id} aria-describedby={d} aria-invalid={inv} maxLength={600} value={f.description} onChange={(e) => set('description', e.target.value)} />}
      </Field>
      <div className="flex gap-2">
        {(['establishment', 'professional'] as const).map((k) => (
          <button key={k} type="button" aria-pressed={ownerKind === k} onClick={() => { setOwnerKind(k); setOwner(null) }} className={cn('h-8 rounded-full border px-3 text-xs font-medium', ownerKind === k ? 'border-baby-500 bg-baby-300/60' : 'border-line')}>
            {k === 'establishment' ? 'Estabelecimento' : 'Profissional'}
          </button>
        ))}
      </div>
      <EntityPicker kind={ownerKind} value={owner} onChange={setOwner} label={ownerKind === 'establishment' ? 'Estabelecimento responsável' : 'Profissional responsável'} error={errors.owner} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Especialidade (opcional)">
          {(id) => <Select id={id} value={f.specialty_id} onChange={(e) => set('specialty_id', e.target.value)}><option value="">Nenhuma</option>{ref.specialties.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select>}
        </Field>
        <Field label="Município (opcional)">
          {(id) => <Select id={id} value={f.municipality_id} onChange={(e) => set('municipality_id', e.target.value)}><option value="">Todo o estado</option>{ref.municipalities.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</Select>}
        </Field>
        <Field label="Início" required>{(id) => <Input id={id} type="date" value={f.starts_at} onChange={(e) => set('starts_at', e.target.value)} />}</Field>
        <Field label="Fim" required error={errors.ends_at}>{(id, d, inv) => <Input id={id} aria-describedby={d} aria-invalid={inv} type="date" value={f.ends_at} onChange={(e) => set('ends_at', e.target.value)} />}</Field>
        <Field label="Situação">
          {(id) => <Select id={id} value={f.status} onChange={(e) => set('status', e.target.value)}>{Object.entries(CAMPAIGN_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>}
        </Field>
        <Field label="Link de saiba mais" error={errors.cta_url}>{(id, d, inv) => <Input id={id} aria-describedby={d} aria-invalid={inv} placeholder="https://" value={f.cta_url} onChange={(e) => set('cta_url', e.target.value)} />}</Field>
      </div>
      <Field label="Responsável técnico" error={errors.responsible_note} hint="Ex.: Dr. Nome Sobrenome — CRM-RO 0000 — RQE 0000 (diretor técnico).">
        {(id, d, inv) => <Input id={id} aria-describedby={d} aria-invalid={inv} maxLength={200} value={f.responsible_note} onChange={(e) => set('responsible_note', e.target.value)} />}
      </Field>
      <Checkbox label="Campanha patrocinada" hint="Exibe o selo “Patrocinado”. Desmarque apenas para campanhas institucionais sem pagamento." checked={f.is_sponsored} onChange={(e) => set('is_sponsored', e.target.checked)} />
    </FormSheet>
  )
}

// ---------------------------------------------------------------------------
// Cupons
// ---------------------------------------------------------------------------
function Coupons() {
  const gw = useGateway()
  const [editing, setEditing] = useState<Coupon | 'new' | null>(null)
  const q = useQuery({ queryKey: ['admin', 'coupons'], queryFn: async () => (await gw.select<Coupon>('coupons', { order: [{ col: 'valid_until', asc: false }] })).rows })
  const rows = q.data ?? []
  const names = useNames(rows.map((c) => c.establishment_id), [])
  const remove = useAdminAction((id: string) => gw.remove('coupons', { id }), 'Cupom removido')
  const toggle = useAdminAction((c: Coupon) => gw.update('coupons', { id: c.id }, { is_active: !c.is_active }), 'Cupom atualizado')
  return (
    <section>
      <div className="mb-3 flex justify-end"><Button icon={<Plus className="size-4" />} onClick={() => setEditing('new')}>Novo cupom</Button></div>
      {q.isLoading ? <Spinner /> : rows.length === 0 ? (
        <EmptyState icon={<Ticket className="size-6" />} title="Nenhum cupom" />
      ) : (
        <Table head={<tr><Th>Código</Th><Th>Serviço</Th><Th>Estabelecimento</Th><Th>Desconto</Th><Th>Validade</Th><Th>Usos</Th><Th><span className="sr-only">Ações</span></Th></tr>}>
          {rows.map((c) => (
            <tr key={c.id}>
              <Td className="font-mono text-[13px] font-semibold">{c.code}</Td>
              <Td>{c.service_description}</Td>
              <Td>{names.data?.get(c.establishment_id) ?? '—'}</Td>
              <Td className="whitespace-nowrap">{c.discount_type === 'percentual' ? `${formatNumber(Number(c.discount_value))}%` : formatCurrency(Number(c.discount_value))}</Td>
              <Td><Period from={c.valid_from} to={c.valid_until} /></Td>
              <Td className="tabular-nums">{c.uses_count}{c.max_uses ? ` / ${c.max_uses}` : ''}</Td>
              <Td className="whitespace-nowrap text-right">
                <Button size="sm" variant="ghost" onClick={() => toggle.mutate(c)}>{c.is_active ? 'Desativar' : 'Ativar'}</Button>
                <Button size="sm" variant="ghost" icon={<Pencil className="size-4" />} onClick={() => setEditing(c)}>Editar</Button>
                <ConfirmButton label="Remover" icon={<Trash2 className="size-4" />} title="Remover cupom?" body={`O cupom ${c.code} deixará de aparecer no site.`} confirmLabel="Remover" onConfirm={() => remove.mutateAsync(c.id)} />
              </Td>
            </tr>
          ))}
        </Table>
      )}
      {editing ? <CouponForm coupon={editing === 'new' ? null : editing} ownerName={editing !== 'new' ? names.data?.get(editing.establishment_id) : undefined} onClose={() => setEditing(null)} /> : null}
    </section>
  )
}

function CouponForm({ coupon: c, ownerName, onClose }: { coupon: Coupon | null; ownerName?: string; onClose: () => void }) {
  const gw = useGateway()
  const campaigns = useQuery({ queryKey: ['admin', 'campaigns'], queryFn: async () => (await gw.select<Campaign>('campaigns', { order: [{ col: 'ends_at', asc: false }] })).rows })
  const [owner, setOwner] = useState<Picked>(c ? { id: c.establishment_id, label: ownerName ?? 'Selecionado' } : null)
  const [f, setF] = useState({
    code: c?.code ?? '', campaign_id: c?.campaign_id ?? '', service_description: c?.service_description ?? '',
    discount_type: c?.discount_type ?? 'percentual', discount_value: c ? String(c.discount_value) : '', rules: c?.rules ?? '',
    valid_from: c?.valid_from ?? today(), valid_until: c?.valid_until ?? '', max_uses: c?.max_uses ? String(c.max_uses) : '', is_active: c?.is_active ?? true,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = (k: keyof typeof f, v: string | boolean) => setF((x) => ({ ...x, [k]: v }))
  const save = useAdminAction(async () => {
    const row = {
      code: f.code.trim().toUpperCase(), campaign_id: f.campaign_id || null, establishment_id: owner?.id,
      service_description: f.service_description.trim(), discount_type: f.discount_type, discount_value: Number(f.discount_value.replace(',', '.')),
      rules: f.rules.trim(), valid_from: f.valid_from, valid_until: f.valid_until, max_uses: f.max_uses ? Number(f.max_uses) : null, is_active: f.is_active,
    }
    return c ? gw.update('coupons', { id: c.id }, row) : gw.insert('coupons', row)
  }, 'Cupom salvo')
  const submit = () => {
    const e: Record<string, string> = {}
    if (!/^[A-Z0-9-]{4,24}$/.test(f.code.trim().toUpperCase())) e.code = 'Use 4 a 24 letras, números ou hífen.'
    if (!owner) e.owner = 'Escolha o estabelecimento.'
    if (f.service_description.trim().length < 3) e.service_description = 'Descreva o serviço.'
    const v = Number(f.discount_value.replace(',', '.'))
    if (!(v > 0) || (f.discount_type === 'percentual' && v > 100)) e.discount_value = 'Valor inválido.'
    if (f.rules.trim().length < 10) e.rules = 'Informe as regras de uso.'
    if (!f.valid_until || f.valid_until < f.valid_from) e.valid_until = 'Informe um período válido.'
    if (f.max_uses && !(Number(f.max_uses) > 0)) e.max_uses = 'Número inválido.'
    setErrors(e)
    if (!Object.keys(e).length) save.mutate(undefined, { onSuccess: onClose })
  }
  return (
    <FormSheet open title={c ? `Editar cupom ${c.code}` : 'Novo cupom'} onClose={onClose} onSave={submit} busy={save.isPending}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Código" required error={errors.code}>{(id, d, inv) => <Input id={id} aria-describedby={d} aria-invalid={inv} className="font-mono uppercase" maxLength={24} value={f.code} onChange={(e) => set('code', e.target.value.toUpperCase())} />}</Field>
        <Field label="Campanha (opcional)">
          {(id) => <Select id={id} value={f.campaign_id} onChange={(e) => set('campaign_id', e.target.value)}><option value="">Nenhuma</option>{(campaigns.data ?? []).map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}</Select>}
        </Field>
      </div>
      <EntityPicker kind="establishment" value={owner} onChange={setOwner} label="Estabelecimento" error={errors.owner} />
      <Field label="Serviço" required error={errors.service_description}>{(id, d, inv) => <Input id={id} aria-describedby={d} aria-invalid={inv} maxLength={160} value={f.service_description} onChange={(e) => set('service_description', e.target.value)} />}</Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Tipo de desconto">
          {(id) => <Select id={id} value={f.discount_type} onChange={(e) => set('discount_type', e.target.value)}><option value="percentual">Percentual (%)</option><option value="valor_fixo">Valor fixo (R$)</option></Select>}
        </Field>
        <Field label="Valor" required error={errors.discount_value}>{(id, d, inv) => <Input id={id} aria-describedby={d} aria-invalid={inv} inputMode="decimal" value={f.discount_value} onChange={(e) => set('discount_value', e.target.value)} />}</Field>
        <Field label="Válido de" required>{(id) => <Input id={id} type="date" value={f.valid_from} onChange={(e) => set('valid_from', e.target.value)} />}</Field>
        <Field label="Válido até" required error={errors.valid_until}>{(id, d, inv) => <Input id={id} aria-describedby={d} aria-invalid={inv} type="date" value={f.valid_until} onChange={(e) => set('valid_until', e.target.value)} />}</Field>
        <Field label="Limite de usos" hint="Vazio = sem limite." error={errors.max_uses}>{(id, d, inv) => <Input id={id} aria-describedby={d} aria-invalid={inv} inputMode="numeric" value={f.max_uses} onChange={(e) => set('max_uses', e.target.value.replace(/\D/g, ''))} />}</Field>
      </div>
      <Field label="Regras de uso" required error={errors.rules}>{(id, d, inv) => <Textarea id={id} aria-describedby={d} aria-invalid={inv} maxLength={600} value={f.rules} onChange={(e) => set('rules', e.target.value)} />}</Field>
      <Checkbox label="Cupom ativo" checked={f.is_active} onChange={(e) => set('is_active', e.target.checked)} />
    </FormSheet>
  )
}

// ---------------------------------------------------------------------------
// Anúncios
// ---------------------------------------------------------------------------
function Ads() {
  const gw = useGateway()
  const [editing, setEditing] = useState<Advertisement | 'new' | null>(null)
  const q = useQuery({ queryKey: ['admin', 'ads'], queryFn: async () => (await gw.select<Advertisement>('advertisements', { order: [{ col: 'ends_at', asc: false }] })).rows })
  const remove = useAdminAction((id: string) => gw.remove('advertisements', { id }), 'Anúncio removido')
  const toggle = useAdminAction((a: Advertisement) => gw.update('advertisements', { id: a.id }, { is_active: !a.is_active }), 'Anúncio atualizado')
  const rows = q.data ?? []
  return (
    <section>
      <div className="mb-3 flex justify-end"><Button icon={<Plus className="size-4" />} onClick={() => setEditing('new')}>Novo anúncio</Button></div>
      {q.isLoading ? <Spinner /> : rows.length === 0 ? (
        <EmptyState icon={<Building2 className="size-6" />} title="Nenhum anúncio" />
      ) : (
        <Table head={<tr><Th>Anúncio</Th><Th>Posição</Th><Th>Período</Th><Th className="text-right">Exibições</Th><Th className="text-right">Cliques</Th><Th>Situação</Th><Th><span className="sr-only">Ações</span></Th></tr>}>
          {rows.map((a) => (
            <tr key={a.id}>
              <Td>
                <p className="font-medium">{a.title}</p>
                <p className="text-xs text-navy-400">{a.advertiser_name}</p>
              </Td>
              <Td className="text-navy-600">{PLACEMENT_LABEL[a.placement]}</Td>
              <Td><Period from={a.starts_at} to={a.ends_at} /></Td>
              <Td className="text-right tabular-nums">{formatNumber(a.impressions)}</Td>
              <Td className="text-right tabular-nums">{formatNumber(a.clicks)}</Td>
              <Td>
                <div className="flex flex-wrap gap-1">
                  <Badge tone={a.is_active ? 'navy' : 'muted'}>{a.is_active ? 'Ativo' : 'Inativo'}</Badge>
                  <OriginBadge origin={a.data_origin} />
                </div>
              </Td>
              <Td className="whitespace-nowrap text-right">
                <Button size="sm" variant="ghost" onClick={() => toggle.mutate(a)}>{a.is_active ? 'Desativar' : 'Ativar'}</Button>
                <Button size="sm" variant="ghost" icon={<Pencil className="size-4" />} onClick={() => setEditing(a)}>Editar</Button>
                <ConfirmButton label="Remover" icon={<Trash2 className="size-4" />} title="Remover anúncio?" body={`“${a.title}” deixará de ser exibido.`} confirmLabel="Remover" onConfirm={() => remove.mutateAsync(a.id)} />
              </Td>
            </tr>
          ))}
        </Table>
      )}
      <p className="mt-3 text-xs text-navy-400">Exibições e cliques são contados de forma agregada, sem identificar quem viu ou clicou.</p>
      {editing ? <AdForm ad={editing === 'new' ? null : editing} onClose={() => setEditing(null)} /> : null}
    </section>
  )
}

function AdForm({ ad: a, onClose }: { ad: Advertisement | null; onClose: () => void }) {
  const gw = useGateway()
  const ref = useReferenceData()
  const [f, setF] = useState({
    title: a?.title ?? '', body: a?.body ?? '', advertiser_name: a?.advertiser_name ?? '', placement: a?.placement ?? 'resultados_lateral',
    target_url: a?.target_url ?? '', image_url: a?.image_url ?? '', municipality_id: a?.municipality_id ? String(a.municipality_id) : '',
    specialty_id: a?.specialty_id ? String(a.specialty_id) : '', starts_at: a?.starts_at ?? today(), ends_at: a?.ends_at ?? '',
    is_active: a?.is_active ?? false, responsible_note: a?.responsible_note ?? '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = (k: keyof typeof f, v: string | boolean) => setF((x) => ({ ...x, [k]: v }))
  const save = useAdminAction(async () => {
    const row = {
      title: f.title.trim(), body: f.body.trim() || null, advertiser_name: f.advertiser_name.trim(), placement: f.placement,
      target_url: f.target_url.trim() || null, image_url: f.image_url.trim() || null,
      municipality_id: f.municipality_id ? Number(f.municipality_id) : null, specialty_id: f.specialty_id ? Number(f.specialty_id) : null,
      starts_at: f.starts_at, ends_at: f.ends_at, is_active: f.is_active, responsible_note: f.responsible_note.trim() || null,
    }
    return a ? gw.update('advertisements', { id: a.id }, row) : gw.insert('advertisements', row)
  }, 'Anúncio salvo')
  const submit = () => {
    const e: Record<string, string> = {}
    if (f.title.trim().length < 3) e.title = 'Informe o título.'
    if (f.advertiser_name.trim().length < 2) e.advertiser_name = 'Informe o anunciante.'
    if (!isHttpUrl(f.target_url)) e.target_url = 'Use um endereço https://'
    if (f.image_url && !/^https:\/\//i.test(f.image_url.trim())) e.image_url = 'Use uma imagem com endereço https://'
    if (!f.ends_at || f.ends_at < f.starts_at) e.ends_at = 'Informe um período válido.'
    if (f.is_active && f.responsible_note.trim().length < 5) e.responsible_note = 'Informe o responsável técnico antes de ativar.'
    setErrors(e)
    if (!Object.keys(e).length) save.mutate(undefined, { onSuccess: onClose })
  }
  return (
    <FormSheet open title={a ? 'Editar anúncio' : 'Novo anúncio'} onClose={onClose} onSave={submit} busy={save.isPending}>
      <Field label="Título" required error={errors.title}>{(id, d, inv) => <Input id={id} aria-describedby={d} aria-invalid={inv} maxLength={90} value={f.title} onChange={(e) => set('title', e.target.value)} />}</Field>
      <Field label="Texto">{(id) => <Textarea id={id} maxLength={240} value={f.body} onChange={(e) => set('body', e.target.value)} />}</Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Anunciante" required error={errors.advertiser_name}>{(id, d, inv) => <Input id={id} aria-describedby={d} aria-invalid={inv} value={f.advertiser_name} onChange={(e) => set('advertiser_name', e.target.value)} />}</Field>
        <Field label="Posição">
          {(id) => <Select id={id} value={f.placement} onChange={(e) => set('placement', e.target.value)}>{Object.entries(PLACEMENT_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>}
        </Field>
        <Field label="Link de destino" error={errors.target_url}>{(id, d, inv) => <Input id={id} aria-describedby={d} aria-invalid={inv} placeholder="https://" value={f.target_url} onChange={(e) => set('target_url', e.target.value)} />}</Field>
        <Field label="Imagem (URL https)" error={errors.image_url}>{(id, d, inv) => <Input id={id} aria-describedby={d} aria-invalid={inv} placeholder="https://" value={f.image_url} onChange={(e) => set('image_url', e.target.value)} />}</Field>
        <Field label="Município (opcional)">
          {(id) => <Select id={id} value={f.municipality_id} onChange={(e) => set('municipality_id', e.target.value)}><option value="">Todo o estado</option>{ref.municipalities.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</Select>}
        </Field>
        <Field label="Especialidade (opcional)">
          {(id) => <Select id={id} value={f.specialty_id} onChange={(e) => set('specialty_id', e.target.value)}><option value="">Todas</option>{ref.specialties.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select>}
        </Field>
        <Field label="Início" required>{(id) => <Input id={id} type="date" value={f.starts_at} onChange={(e) => set('starts_at', e.target.value)} />}</Field>
        <Field label="Fim" required error={errors.ends_at}>{(id, d, inv) => <Input id={id} aria-describedby={d} aria-invalid={inv} type="date" value={f.ends_at} onChange={(e) => set('ends_at', e.target.value)} />}</Field>
      </div>
      <Field label="Responsável técnico" error={errors.responsible_note} hint="Obrigatório para anúncio de serviço de saúde.">
        {(id, d, inv) => <Input id={id} aria-describedby={d} aria-invalid={inv} maxLength={200} value={f.responsible_note} onChange={(e) => set('responsible_note', e.target.value)} />}
      </Field>
      <Checkbox label="Anúncio ativo" hint="Aparece com o selo “Publicidade”, separado dos resultados." checked={f.is_active} onChange={(e) => set('is_active', e.target.checked)} />
    </FormSheet>
  )
}
