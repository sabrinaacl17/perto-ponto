import { useState } from 'react'
import { Send } from 'lucide-react'
import { FormCard, SubmitSuccess, type Errors } from '@/components/forms/Wizard'
import { Button } from '@/components/ui/Button'
import { Field, Input, Select, Textarea } from '@/components/ui/Form'
import { Notice } from '@/components/ui/Feedback'
import { useGateway } from '@/data/context'
import { isValidEmail, onlyDigits } from '@/lib/validators'

const RIGHTS = [
  ['confirmacao_acesso', 'Confirmar se tratamos meus dados e acessá-los'],
  ['correcao', 'Corrigir dados incompletos ou desatualizados'],
  ['eliminacao', 'Remover meu perfil ou meus dados'],
  ['revogacao', 'Revogar o consentimento de publicação'],
  ['informacao', 'Saber com quem os dados são compartilhados'],
  ['outro', 'Outro pedido'],
] as const

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="mt-2 space-y-2 text-[15px] leading-relaxed text-navy-600">{children}</div>
    </section>
  )
}

export function PrivacyPage() {
  const gw = useGateway()
  const [f, setF] = useState({ kind: 'confirmacao_acesso', name: '', email: '', phone: '', details: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [sending, setSending] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    const e: Errors = {}
    if (f.name.trim().length < 3) e.name = 'Informe seu nome.'
    if (!isValidEmail(f.email)) e.email = 'Informe um e-mail válido.'
    if (f.details.trim().length < 10) e.details = 'Descreva o pedido (ex.: qual perfil, o que corrigir).'
    setErrors(e)
    if (Object.keys(e).length) return
    setSending(true)
    setServerError(null)
    try {
      const id = await gw.rpc<string>('pp_submit_change_request', {
        p_type: 'direitos_titular',
        p_entity_id: null,
        p_payload: { right: f.kind, message: f.details.trim() },
        p_name: f.name.trim(),
        p_email: f.email.trim(),
        p_phone: onlyDigits(f.phone) || null,
      })
      setDone(id)
      window.scrollTo({ top: 0 })
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Não foi possível enviar.')
    } finally {
      setSending(false)
    }
  }

  if (done) {
    return (
      <SubmitSuccess title="Pedido registrado" protocol={done}>
        <p>A LGPD prevê resposta em até 15 dias para confirmação e acesso. Responderemos em {f.email}.</p>
        <p className="text-xs text-navy-400">Podemos pedir uma confirmação de identidade antes de atender, para proteger seus dados.</p>
      </SubmitSuccess>
    )
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-10 px-4 pb-20 pt-10 sm:px-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-navy-400">Lei Geral de Proteção de Dados</p>
        <h1 className="mt-2 text-3xl font-semibold">Privacidade</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-navy-500">Como o Perto Ponto trata dados pessoais, em linguagem simples.</p>
      </header>

      <Notice title="Versão de demonstração">
        Este MVP roda no seu navegador: buscas, cadastros e pedidos ficam guardados apenas neste dispositivo. Não há envio a servidor do Perto Ponto.
      </Notice>

      <Block title="Quem usa o site para buscar">
        <p>Não pedimos cadastro, não guardamos histórico de buscas e não usamos cookies de rastreamento ou publicidade.</p>
        <p>
          <strong>Localização atual:</strong> só é lida quando você toca em “Usar minha localização” e autoriza no navegador. A posição é usada no próprio dispositivo para achar o município e calcular distâncias; ela não vai para o endereço da página nem para nossos registros.
        </p>
        <p>
          <strong>Serviços externos, só quando você pede:</strong> “buscar endereço” envia o texto digitado ao Nominatim (OpenStreetMap); “distância por estrada” envia as coordenadas de origem e destino ao OSRM; “Como chegar” abre o Google Maps ou o OpenStreetMap. O mapa de fundo é carregado dos servidores do OpenStreetMap.
        </p>
        <p>Não coletamos dados de saúde de pacientes. A busca por necessidades (“dor de cabeça”, por exemplo) é feita no dispositivo e não é registrada.</p>
      </Block>

      <Block title="Profissionais e estabelecimentos">
        <p>Publicamos dados profissionais com o consentimento do titular (registro no conselho, especialidades, títulos, locais, agenda e contatos profissionais) para que pacientes encontrem atendimento.</p>
        <p>Dados do responsável pelo cadastro (nome, e-mail e telefone de retorno) servem só para a análise e não são publicados. Documentos comprobatórios, quando pedidos, ficam restritos à equipe.</p>
        <p>Estabelecimentos importados do CNES são dados públicos do Ministério da Saúde e aparecem identificados como tal.</p>
        <p>Toda alteração feita pela equipe fica registrada em histórico de auditoria, com data e autor.</p>
      </Block>

      <Block title="Seus direitos">
        <p>Você pode pedir confirmação e acesso, correção, anonimização ou eliminação, informação sobre compartilhamento e revogação do consentimento (LGPD, art. 18).</p>
      </Block>

      <form onSubmit={submit} noValidate>
        <FormCard title="Fazer um pedido" description="Usamos estes dados apenas para responder ao pedido.">
          <Field label="O que você quer fazer?">
            {(id) => (
              <Select id={id} value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}>
                {RIGHTS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </Select>
            )}
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Nome" required error={errors.name}>
              {(id, db, inv) => <Input id={id} aria-describedby={db} aria-invalid={inv} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" />}
            </Field>
            <Field label="E-mail" required error={errors.email}>
              {(id, db, inv) => <Input id={id} aria-describedby={db} aria-invalid={inv} type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" />}
            </Field>
          </div>
          <Field label="Telefone (opcional)">
            {(id) => <Input id={id} type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />}
          </Field>
          <Field label="Detalhes" required error={errors.details} hint="Indique o perfil (nome e registro) e o que deseja.">
            {(id, db, inv) => <Textarea id={id} aria-describedby={db} aria-invalid={inv} value={f.details} maxLength={2000} onChange={(e) => setF({ ...f, details: e.target.value })} />}
          </Field>
          {serverError ? <Notice tone="error" title="Não foi possível enviar">{serverError}</Notice> : null}
          <div className="flex justify-end">
            <Button type="submit" disabled={sending} icon={<Send className="size-4" />}>{sending ? 'Enviando…' : 'Enviar pedido'}</Button>
          </div>
        </FormCard>
      </form>
    </div>
  )
}
