// Dados DEMONSTRATIVOS do Perto Ponto.
// Tudo aqui é fictício: pessoas, registros (prefixo DEMO-), estabelecimentos
// ("Demonstrativa/o" no nome), telefones inválidos (DDD + 0000) e e-mails no
// domínio reservado .invalid. Coordenadas = sede municipal oficial (aproximada).
// Servem apenas para demonstrar a busca, a agenda territorial e o painel.
// A administradora remove tudo com um clique ("Remover dados demonstrativos").
import { normalize } from './lib.mjs'

const W = { dom: 0, seg: 1, ter: 2, qua: 3, qui: 4, sex: 5, sab: 6 }

const ESTABLISHMENTS = [
  ['pvh-centro', 'Clínica Demonstrativa Centro', 'Porto Velho', 'clinica-especializada'],
  ['pvh-norte', 'Policlínica Demonstrativa Norte', 'Porto Velho', 'policlinica'],
  ['jip-1', 'Clínica Demonstrativa Ji-Paraná', 'Ji-Paraná', 'clinica-especializada'],
  ['jip-2', 'Centro Médico Demonstrativo Ji-Paraná', 'Ji-Paraná', 'policlinica'],
  ['ari', 'Clínica Demonstrativa Ariquemes', 'Ariquemes', 'clinica-especializada'],
  ['vil', 'Clínica Demonstrativa Vilhena', 'Vilhena', 'clinica-especializada'],
  ['cac', 'Clínica Demonstrativa Cacoal', 'Cacoal', 'clinica-especializada'],
  ['rol', 'Clínica Demonstrativa Rolim de Moura', 'Rolim de Moura', 'clinica-especializada'],
  ['jaru', 'Consultório Demonstrativo Jaru', 'Jaru', 'consultorio'],
  ['opo', 'Clínica Demonstrativa Ouro Preto', 'Ouro Preto do Oeste', 'clinica-especializada'],
  ['gm', 'Clínica Demonstrativa Guajará-Mirim', 'Guajará-Mirim', 'clinica-especializada'],
  ['pb', 'Clínica Demonstrativa Pimenta Bueno', 'Pimenta Bueno', 'clinica-especializada'],
  ['bur', 'Clínica Demonstrativa Buritis', 'Buritis', 'clinica-especializada'],
  ['reab-jaru', 'Centro de Reabilitação Demonstrativo Jaru', 'Jaru', 'reabilitacao'],
]

// [nome, sexo, categoria, especialidades, estabelecimento-base, agenda, modalidades, plano, extras]
// agenda: [dia, município, início, fim, status?]  status: c = confirmada, v = vagas confirmadas, d = desatualizada
const PROFESSIONALS = [
  ['Helena Moraes', 'f', 'medico', ['neurologia'], 'jip-1', [['ter', 'Ji-Paraná', '08:00', '12:00', 'c'], ['qui', 'Ji-Paraná', '14:00', '18:00']], ['particular', 'convenio'], 'ampliado', { mestrado: 'Mestrado em Ciências da Saúde' }],
  ['Rafael Antunes', 'm', 'medico', ['neurologia'], 'pvh-norte', [['seg', 'Porto Velho', '08:00', '12:00'], ['qua', 'Porto Velho', '08:00', '12:00']], ['sus', 'particular'], 'gratuito', {}],
  ['Caio Freitas', 'm', 'medico', ['neurologia'], 'ari', [['ter', 'Ariquemes', '08:00', '17:00'], ['qui', 'Buritis', '08:00', '12:00']], ['particular', 'convenio'], 'gratuito', {}],
  ['Lívia Andrade', 'f', 'medico', ['cardiologia'], 'jaru', [['seg', 'Jaru', '08:00', '17:00', 'v'], ['qua', 'Ouro Preto do Oeste', '08:00', '12:00', 'c'], ['sex', 'Ariquemes', '13:00', '18:00']], ['particular', 'convenio'], 'ampliado', { doutorado: 'Doutorado em Cardiologia' }],
  ['Marcos Vieira', 'm', 'medico', ['cardiologia'], 'pvh-centro', [['ter', 'Porto Velho', '08:00', '12:00'], ['qui', 'Porto Velho', '14:00', '18:00']], ['particular'], 'gratuito', {}],
  ['Paulo Siqueira', 'm', 'medico', ['cardiologia'], 'vil', [['seg', 'Vilhena', '08:00', '17:00'], ['qui', 'Colorado do Oeste', '08:00', '12:00']], ['sus', 'particular'], 'gratuito', {}],
  ['Beatriz Nogueira', 'f', 'medico', ['endocrinologia-e-metabologia'], 'pvh-centro', [['seg', 'Porto Velho', '14:00', '18:00'], ['qua', 'Porto Velho', '14:00', '18:00']], ['particular', 'convenio'], 'ampliado', {}],
  ['Tiago Lacerda', 'm', 'medico', ['endocrinologia-e-metabologia'], 'cac', [['ter', 'Cacoal', '08:00', '17:00'], ['sex', 'Pimenta Bueno', '08:00', '12:00']], ['particular'], 'gratuito', {}],
  ['Fernando Rocha', 'm', 'medico', ['cirurgia-plastica'], 'pvh-centro', [['qua', 'Porto Velho', '08:00', '17:00']], ['particular'], 'gratuito', {}],
  ['Renata Campos', 'f', 'medico', ['cirurgia-plastica'], 'jip-2', [['sex', 'Ji-Paraná', '08:00', '12:00']], ['particular', 'convenio'], 'gratuito', {}],
  ['Gustavo Lima', 'm', 'medico', ['radiologia-e-diagnostico-por-imagem'], 'pvh-norte', [['seg', 'Porto Velho', '07:00', '13:00'], ['ter', 'Porto Velho', '07:00', '13:00'], ['qua', 'Porto Velho', '07:00', '13:00']], ['sus', 'particular', 'convenio'], 'gratuito', {}],
  ['Patrícia Melo', 'f', 'medico', ['radiologia-e-diagnostico-por-imagem'], 'cac', [['seg', 'Cacoal', '07:00', '13:00'], ['qui', 'Cacoal', '07:00', '13:00']], ['particular', 'convenio'], 'gratuito', {}],
  ['André Pacheco', 'm', 'medico', ['neurocirurgia'], 'pvh-norte', [['qui', 'Porto Velho', '08:00', '12:00']], ['sus', 'particular'], 'gratuito', {}],
  ['Vinícius Prado', 'm', 'medico', ['neurocirurgia'], 'cac', [['ter', 'Cacoal', '14:00', '18:00']], ['particular', 'convenio'], 'gratuito', {}],
  ['Juliana Barros', 'f', 'medico', ['otorrinolaringologia'], 'jip-1', [['seg', 'Ji-Paraná', '08:00', '17:00'], ['qua', 'Jaru', '08:00', '12:00', 'c']], ['particular', 'convenio'], 'ampliado', {}],
  ['Eduardo Farias', 'm', 'medico', ['otorrinolaringologia'], 'pvh-centro', [['ter', 'Porto Velho', '08:00', '12:00'], ['sex', 'Porto Velho', '08:00', '12:00']], ['particular'], 'gratuito', {}],
  ['Camila Duarte', 'f', 'medico', ['oftalmologia'], 'ari', [['seg', 'Ariquemes', '08:00', '17:00'], ['sex', 'Machadinho D\'Oeste', '08:00', '12:00']], ['particular', 'convenio'], 'ampliado', {}],
  ['Roberto Sales', 'm', 'medico', ['oftalmologia'], 'rol', [['seg', 'Rolim de Moura', '08:00', '17:00'], ['ter', 'Alta Floresta D\'Oeste', '08:00', '12:00']], ['sus', 'particular'], 'gratuito', {}],
  ['Igor Matos', 'm', 'medico', ['oftalmologia'], 'pvh-centro', [['qua', 'Porto Velho', '08:00', '17:00']], ['particular'], 'gratuito', {}],
  ['Sofia Rezende', 'f', 'cirurgiao_dentista', ['odontologia'], 'jaru', [['seg', 'Jaru', '08:00', '18:00'], ['ter', 'Jaru', '08:00', '18:00'], ['qui', 'Theobroma', '08:00', '12:00']], ['particular'], 'gratuito', {}],
  ['Diego Fontes', 'm', 'cirurgiao_dentista', ['odontologia'], 'vil', [['seg', 'Vilhena', '08:00', '18:00'], ['qua', 'Vilhena', '08:00', '18:00']], ['particular', 'convenio'], 'gratuito', {}],
  ['Larissa Costa', 'f', 'cirurgiao_dentista', ['odontologia'], 'gm', [['ter', 'Guajará-Mirim', '08:00', '17:00']], ['sus', 'particular'], 'gratuito', {}],
  ['Henrique Barreto', 'm', 'medico', ['gastroenterologia', 'hepatologia'], 'pvh-centro', [['seg', 'Porto Velho', '08:00', '12:00'], ['qui', 'Porto Velho', '08:00', '12:00']], ['particular', 'convenio'], 'ampliado', { doutorado: 'Doutorado em Gastroenterologia' }],
  ['Mariana Tavares', 'f', 'medico', ['gastroenterologia'], 'jip-2', [['ter', 'Ji-Paraná', '08:00', '17:00']], ['particular'], 'gratuito', {}],
  ['Aline Ferraz', 'f', 'medico', ['pneumologia'], 'pvh-norte', [['ter', 'Porto Velho', '14:00', '18:00'], ['sex', 'Porto Velho', '08:00', '12:00']], ['sus', 'particular'], 'gratuito', {}],
  ['Leonardo Brito', 'm', 'medico', ['pneumologia'], 'ari', [['qua', 'Ariquemes', '08:00', '17:00']], ['particular', 'convenio'], 'gratuito', {}],
  ['Natália Pires', 'f', 'medico', ['ginecologia-e-obstetricia'], 'jaru', [['seg', 'Jaru', '08:00', '12:00'], ['qua', 'Jaru', '14:00', '18:00'], ['ter', 'Theobroma', '08:00', '12:00']], ['sus', 'particular'], 'ampliado', {}],
  ['Carolina Teles', 'f', 'medico', ['ginecologia-e-obstetricia'], 'vil', [['ter', 'Vilhena', '08:00', '17:00']], ['particular', 'convenio'], 'gratuito', {}],
  ['Débora Assis', 'f', 'medico', ['ginecologia-e-obstetricia'], 'gm', [['seg', 'Guajará-Mirim', '08:00', '17:00'], ['qui', 'Nova Mamoré', '08:00', '12:00']], ['sus'], 'gratuito', {}],
  ['Felipe Moura', 'm', 'medico', ['urologia'], 'jip-1', [['qua', 'Ji-Paraná', '08:00', '17:00']], ['particular', 'convenio'], 'gratuito', {}],
  ['Ricardo Peixoto', 'm', 'medico', ['urologia'], 'pvh-centro', [['seg', 'Porto Velho', '14:00', '18:00']], ['particular'], 'gratuito', {}],
  ['Bruno Teixeira', 'm', 'medico', ['ortopedia-e-traumatologia'], 'jip-2', [['seg', 'Ji-Paraná', '08:00', '17:00'], ['sex', 'Jaru', '08:00', '12:00', 'd']], ['sus', 'particular', 'convenio'], 'gratuito', {}],
  ['Otávio Ramos', 'm', 'medico', ['ortopedia-e-traumatologia'], 'vil', [['qua', 'Vilhena', '08:00', '17:00']], ['particular'], 'gratuito', {}],
  ['Bianca Leal', 'f', 'medico', ['ortopedia-e-traumatologia'], 'pvh-norte', [['ter', 'Porto Velho', '08:00', '12:00'], ['qui', 'Porto Velho', '08:00', '12:00']], ['sus', 'particular'], 'gratuito', {}],
  ['Isabela Cardoso', 'f', 'medico', ['dermatologia'], 'cac', [['seg', 'Cacoal', '08:00', '17:00'], ['qua', 'Rolim de Moura', '08:00', '12:00']], ['particular', 'convenio'], 'ampliado', {}],
  ['Rodrigo Nunes', 'm', 'medico', ['dermatologia'], 'pvh-centro', [['sex', 'Porto Velho', '08:00', '17:00']], ['particular'], 'gratuito', {}],
  ['Samuel Correia', 'm', 'medico', ['psiquiatria'], 'pvh-norte', [['seg', 'Porto Velho', '08:00', '12:00'], ['qua', 'Porto Velho', '08:00', '12:00']], ['sus', 'particular'], 'gratuito', {}],
  ['Fernanda Araújo', 'f', 'medico', ['psiquiatria'], 'jip-1', [['qui', 'Ji-Paraná', '08:00', '17:00']], ['particular', 'convenio'], 'gratuito', {}],
  ['Ana Luiza Prado', 'f', 'psicologo', ['psicologia'], 'jaru', [['seg', 'Jaru', '08:00', '18:00'], ['qua', 'Jaru', '08:00', '18:00']], ['particular'], 'ampliado', {}],
  ['Mateus Ribeiro', 'm', 'psicologo', ['psicologia'], 'ari', [['ter', 'Ariquemes', '08:00', '18:00'], ['qui', 'Ariquemes', '08:00', '18:00']], ['particular', 'convenio'], 'gratuito', {}],
  ['Gabriela Rios', 'f', 'medico', ['pediatria'], 'jaru', [['ter', 'Jaru', '08:00', '17:00'], ['qui', 'Jaru', '08:00', '12:00']], ['sus', 'particular'], 'gratuito', {}],
  ['Lucas Amaral', 'm', 'medico', ['pediatria'], 'pvh-centro', [['seg', 'Porto Velho', '08:00', '17:00']], ['particular', 'convenio'], 'gratuito', {}],
  ['Vanessa Lopes', 'f', 'medico', ['pediatria'], 'bur', [['qua', 'Buritis', '08:00', '17:00']], ['sus', 'particular'], 'gratuito', {}],
  ['Murilo Castro', 'm', 'medico', ['nefrologia'], 'pvh-norte', [['ter', 'Porto Velho', '08:00', '12:00'], ['qui', 'Ariquemes', '14:00', '18:00']], ['sus', 'particular'], 'gratuito', {}],
  ['Priscila Mendes', 'f', 'medico', ['nefrologia'], 'jip-2', [['qua', 'Ji-Paraná', '08:00', '12:00']], ['particular'], 'gratuito', {}],
  ['Tatiane Rosa', 'f', 'medico', ['reumatologia'], 'pvh-centro', [['qua', 'Porto Velho', '14:00', '18:00']], ['particular', 'convenio'], 'gratuito', {}],
  ['César Brandão', 'm', 'medico', ['reumatologia'], 'cac', [['qui', 'Cacoal', '08:00', '12:00']], ['particular'], 'gratuito', {}],
  ['Elisa Gouveia', 'f', 'medico', ['mastologia'], 'pvh-norte', [['seg', 'Porto Velho', '14:00', '18:00']], ['sus', 'particular'], 'gratuito', {}],
  ['Raquel Moreira', 'f', 'medico', ['mastologia'], 'jip-1', [['ter', 'Ji-Paraná', '14:00', '18:00'], ['sex', 'Ouro Preto do Oeste', '08:00', '12:00']], ['particular', 'convenio'], 'gratuito', {}],
  ['Daniel Coelho', 'm', 'medico', ['clinica-medica'], 'jaru', [['seg', 'Jaru', '08:00', '17:00'], ['ter', 'Jaru', '08:00', '17:00'], ['sex', 'Governador Jorge Teixeira', '08:00', '12:00']], ['sus', 'particular'], 'gratuito', {}],
  ['Paula Guimarães', 'f', 'medico', ['clinica-medica'], 'opo', [['seg', 'Ouro Preto do Oeste', '08:00', '17:00'], ['qua', 'Ouro Preto do Oeste', '08:00', '17:00']], ['sus', 'particular'], 'gratuito', {}],
  ['Alexandre Pinto', 'm', 'medico', ['clinica-medica'], 'gm', [['qua', 'Guajará-Mirim', '08:00', '17:00']], ['particular'], 'gratuito', {}],
  ['Luana Batista', 'f', 'medico', ['medicina-de-familia-e-comunidade'], null, [['seg', 'Machadinho D\'Oeste', '07:00', '16:00'], ['qua', 'Machadinho D\'Oeste', '07:00', '16:00']], ['sus'], 'gratuito', { city: 'Machadinho D\'Oeste' }],
  ['Pedro Cunha', 'm', 'medico', ['medicina-de-familia-e-comunidade'], null, [['ter', 'Presidente Médici', '07:00', '16:00'], ['qui', 'Presidente Médici', '07:00', '16:00']], ['sus'], 'gratuito', { city: 'Presidente Médici' }],
  ['Joana Vasconcelos', 'f', 'medico', ['medicina-de-familia-e-comunidade'], null, [['seg', 'Costa Marques', '07:00', '16:00']], ['sus'], 'gratuito', { city: 'Costa Marques' }],
  ['Thiago Rangel', 'm', 'medico', ['atendimento-medico-geral'], null, [['ter', 'Nova Mamoré', '07:00', '16:00'], ['qui', 'Nova Mamoré', '07:00', '16:00']], ['sus', 'particular'], 'gratuito', { city: 'Nova Mamoré', pos: 'Pós-graduação lato sensu em Dermatologia' }],
  ['Carla Monteiro', 'f', 'fisioterapeuta', ['fisioterapia'], 'reab-jaru', [['seg', 'Jaru', '07:00', '19:00'], ['qua', 'Jaru', '07:00', '19:00'], ['sex', 'Jaru', '07:00', '19:00']], ['particular', 'convenio'], 'gratuito', {}],
  ['Hugo Barbosa', 'm', 'fisioterapeuta', ['fisioterapia'], 'vil', [['ter', 'Vilhena', '07:00', '19:00']], ['particular'], 'gratuito', {}],
  ['Lorena Aguiar', 'f', 'nutricionista', ['nutricao'], 'jip-2', [['qua', 'Ji-Paraná', '08:00', '17:00']], ['particular'], 'gratuito', {}],
  ['Bruna Leite', 'f', 'fonoaudiologo', ['fonoaudiologia'], 'pvh-centro', [['qui', 'Porto Velho', '08:00', '17:00']], ['particular', 'convenio'], 'gratuito', {}],
]

// Cadastros que chegam pelo formulário público e aguardam análise
const PENDING = [
  ['Vitor Hugo Lins', 'm', 'medico', ['neurologia'], 'Jaru', [['seg', 'Jaru', '08:00', '12:00'], ['qua', 'Jaru', '14:00', '18:00']], ['particular']],
  ['Marina Azevedo', 'f', 'medico', ['pediatria'], 'Cerejeiras', [['ter', 'Cerejeiras', '08:00', '17:00']], ['sus', 'particular']],
  ['Renan Duarte', 'm', 'psicologo', ['psicologia'], 'Rolim de Moura', [['sex', 'Rolim de Moura', '08:00', '18:00']], ['particular']],
]

const COUNCIL = {
  medico: 'CRM', psicologo: 'CRP', cirurgiao_dentista: 'CRO', fisioterapeuta: 'CREFITO', nutricionista: 'CRN', fonoaudiologo: 'CRFa',
}

export function buildDemo({ munByName, uuidFrom, q, sqlArray, insertRows }) {
  const mun = (name) => {
    const m = munByName.get(normalize(name))
    if (!m) throw new Error(`Município demonstrativo inexistente: ${name}`)
    return m
  }
  const spec = (slug) => `(select id from specialties where slug = ${q(slug)})`
  const out = [`-- Perto Ponto — DADOS DEMONSTRATIVOS (fictícios). Gerado por scripts/data/build-seed.mjs.
-- Nenhuma pessoa, registro profissional ou estabelecimento abaixo é real.
begin;
select set_config('pp.skip_audit', 'on', true);`]

  // Estabelecimentos
  const estId = (key) => uuidFrom(`demo:est:${key}`)
  const estCity = new Map(ESTABLISHMENTS.map(([key, , city]) => [key, city]))
  out.push(insertRows('establishments',
    ['id', 'name', 'type_id', 'municipality_id', 'address_street', 'lat', 'lng', 'coord_source', 'phone', 'email',
      'opening_hours', 'description', 'data_origin', 'verification_status', 'is_published'],
    ESTABLISHMENTS.map(([key, name, city, type], i) => {
      const m = mun(city)
      return [q(estId(key)), q(name), `(select id from establishment_types where slug = ${q(type)})`, q(m.id),
        q('Endereço demonstrativo — não é um local real'), q(m.lat), q(m.lng), q('sede_municipal'),
        q(`6900000${String(100 + i).padStart(4, '0')}`), q(`contato.${key}@exemplo.invalid`),
        q('Segunda a sexta, 8h às 18h (demonstrativo)'),
        q('Estabelecimento fictício criado para demonstrar o Perto Ponto. A localização no mapa é a sede do município.'),
        q('demonstrativo'), q('validado'), q(true)]
    })))
  out.push(`insert into establishment_modalities (establishment_id, modality_id)
select e.id, m.id from establishments e, service_modalities m
where e.data_origin = 'demonstrativo' and m.slug in ('particular', 'convenio') on conflict do nothing;`)

  // Profissionais publicados
  const profRows = []
  const credRows = []
  const specRows = []
  const munRows = []
  const modRows = []
  const estLinkRows = []
  const schedRows = []
  const estSpecs = new Map()
  PROFESSIONALS.forEach(([name, sex, category, specs, estKey, agenda, modalities, plan, extra], i) => {
    const id = uuidFrom(`demo:prof:${i}`)
    const n = String(i + 1).padStart(4, '0')
    const title = category === 'medico' ? (sex === 'f' ? 'Dra. ' : 'Dr. ') : ''
    const email = `${normalize(name).replace(/\s+/g, '.')}@exemplo.invalid`
    const bio = plan === 'ampliado'
      ? 'Perfil demonstrativo criado para apresentar o Perto Ponto. As informações não se referem a uma pessoa real.'
      : null
    profRows.push([q(id), q(name), q(title + name), q(category), q(COUNCIL[category]), q(`DEMO-${n}`), q('RO'), q(bio),
      q(plan === 'ampliado' ? 'Experiência profissional fictícia, apenas para demonstração.' : null),
      q(`6900000${n}`), q(`6900000${n}`), q(email), q(plan), q('demonstrativo'), q('validado'), q(true), 'now()', 'now()'])
    specs.forEach((slug, j) => {
      let rqe = null
      if (category === 'medico' && slug !== 'atendimento-medico-geral') {
        rqe = uuidFrom(`demo:cred:${i}:rqe:${slug}`)
        credRows.push([q(rqe), q(id), q('rqe'), q(`RQE em ${slug.replace(/-/g, ' ')}`), q(null), q(`DEMO-R${n}${j}`), q('RO'),
          spec(slug), q(null), q(null), q('validado'), 'now()'])
        credRows.push([q(uuidFrom(`demo:cred:${i}:res:${slug}`)), q(id), q('residencia'), q(`Residência médica (demonstrativa)`),
          q('Instituição demonstrativa'), q(null), q(null), spec(slug), q(2008 + (i % 8)), q(2011 + (i % 8)), q('validado'), 'now()'])
      }
      specRows.push([q(id), spec(slug), rqe ? q(rqe) : 'null', q(j === 0)])
      if (estKey) {
        if (!estSpecs.has(estKey)) estSpecs.set(estKey, new Set())
        estSpecs.get(estKey).add(slug)
      }
    })
    if (extra.mestrado) credRows.push([q(uuidFrom(`demo:cred:${i}:mestrado`)), q(id), q('mestrado'), q(extra.mestrado), q('Universidade demonstrativa'), q(null), q(null), q(null), q(2014), q(2016), q('validado'), 'now()'])
    if (extra.doutorado) credRows.push([q(uuidFrom(`demo:cred:${i}:doutorado`)), q(id), q('doutorado'), q(extra.doutorado), q('Universidade demonstrativa'), q(null), q(null), q(null), q(2016), q(2020), q('validado'), 'now()'])
    if (extra.pos) credRows.push([q(uuidFrom(`demo:cred:${i}:pos`)), q(id), q('pos_graduacao'), q(extra.pos), q('Instituição demonstrativa'), q(null), q(null), q(null), q(2019), q(2020), q('validado'), 'now()'])

    const cities = new Set()
    if (estKey) cities.add(estCity.get(estKey))
    if (extra.city) cities.add(extra.city)
    for (const [, city] of agenda) cities.add(city)
    for (const city of cities) munRows.push([q(id), q(mun(city).id)])
    for (const m of modalities) modRows.push([q(id), `(select id from service_modalities where slug = ${q(m)})`])
    if (estKey) estLinkRows.push([q(id), q(estId(estKey)), q(null)])
    agenda.forEach(([day, city, start, end, status], j) => {
      const atBase = estKey && estCity.get(estKey) === city
      schedRows.push([
        q(uuidFrom(`demo:sched:${i}:${j}`)), q(id), q(mun(city).id), atBase ? q(estId(estKey)) : 'null', q(W[day]), q(start), q(end),
        q('semanal'),
        q(status === 'd' ? 'desatualizada' : status === 'c' || status === 'v' ? 'confirmada' : 'informada'),
        status === 'c' || status === 'v' ? 'now()' : 'null',
        status === 'v' ? 'current_date + 14' : 'null',
        q(atBase ? null : 'Atendimento itinerante (demonstrativo)'),
      ])
    })
  })
  out.push(insertRows('professionals',
    ['id', 'full_name', 'display_name', 'category', 'council', 'council_number', 'council_uf', 'bio', 'experience', 'phone',
      'whatsapp', 'email', 'plan', 'data_origin', 'verification_status', 'is_published', 'consent_publication_at', 'last_reviewed_at'],
    profRows))
  out.push(insertRows('professional_credentials',
    ['id', 'professional_id', 'kind', 'title', 'institution', 'registry_number', 'registry_uf', 'specialty_id', 'year_start', 'year_end',
      'verification_status', 'verified_at'], credRows))
  out.push(insertRows('professional_specialties', ['professional_id', 'specialty_id', 'rqe_credential_id', 'is_primary'], specRows))
  out.push(insertRows('professional_municipalities', ['professional_id', 'municipality_id'], munRows, { suffix: 'on conflict do nothing' }))
  out.push(insertRows('professional_modalities', ['professional_id', 'modality_id'], modRows, { suffix: 'on conflict do nothing' }))
  out.push(insertRows('professional_establishments', ['professional_id', 'establishment_id', 'role'], estLinkRows))
  out.push(insertRows('schedules',
    ['id', 'professional_id', 'municipality_id', 'establishment_id', 'weekday', 'start_time', 'end_time', 'frequency', 'status',
      'confirmed_at', 'slots_confirmed_until', 'notes'], schedRows))
  for (const [key, specs] of estSpecs) {
    for (const slug of specs) {
      out.push(`insert into establishment_specialties (establishment_id, specialty_id) values (${q(estId(key))}, ${spec(slug)}) on conflict do nothing;`)
    }
  }

  // Cadastros pendentes (fila do painel)
  PENDING.forEach(([name, sex, category, specs, city, agenda, modalities], i) => {
    const id = uuidFrom(`demo:pending:${i}`)
    const n = String(900 + i).padStart(4, '0')
    const title = category === 'medico' ? (sex === 'f' ? 'Dra. ' : 'Dr. ') : ''
    const email = `${normalize(name).replace(/\s+/g, '.')}@exemplo.invalid`
    out.push(`insert into professionals (id, full_name, display_name, category, council, council_number, council_uf, phone, whatsapp, email,
  data_origin, verification_status, is_published, consent_publication_at)
values (${q(id)}, ${q(name)}, ${q(title + name)}, ${q(category)}, ${q(COUNCIL[category])}, ${q(`DEMO-${n}`)}, 'RO', ${q(`6900000${n}`)},
  ${q(`6900000${n}`)}, ${q(email)}, 'demonstrativo', 'pendente', false, now());`)
    specs.forEach((slug, j) => {
      let rqe = 'null'
      if (category === 'medico') {
        const cid = uuidFrom(`demo:pending:${i}:rqe:${slug}`)
        rqe = q(cid)
        out.push(`insert into professional_credentials (id, professional_id, kind, title, registry_number, registry_uf, specialty_id)
values (${q(cid)}, ${q(id)}, 'rqe', ${q(`RQE em ${slug.replace(/-/g, ' ')}`)}, ${q(`DEMO-R${n}${j}`)}, 'RO', ${spec(slug)});`)
      }
      out.push(`insert into professional_specialties (professional_id, specialty_id, rqe_credential_id, is_primary) values (${q(id)}, ${spec(slug)}, ${rqe}, ${j === 0});`)
    })
    out.push(`insert into professional_municipalities (professional_id, municipality_id) values (${q(id)}, ${q(mun(city).id)});`)
    for (const m of modalities) out.push(`insert into professional_modalities (professional_id, modality_id) select ${q(id)}, id from service_modalities where slug = ${q(m)};`)
    agenda.forEach(([day, c, start, end], j) => {
      out.push(`insert into schedules (id, professional_id, municipality_id, weekday, start_time, end_time, status)
values (${q(uuidFrom(`demo:pending:${i}:sched:${j}`))}, ${q(id)}, ${q(mun(c).id)}, ${W[day]}, ${q(start)}, ${q(end)}, 'informada');`)
    })
    out.push(`insert into change_requests (request_type, entity_id, payload, requester_name, requester_email, created_at)
values ('novo_profissional', ${q(id)}, ${q(JSON.stringify({ full_name: name, category, specialties: specs, municipality: city, demo: true }))}::jsonb,
  ${q(name)}, ${q(email)}, now() - interval '${i + 1} days');`)
  })

  const pendingEst = uuidFrom('demo:pending:est')
  out.push(`insert into establishments (id, name, type_id, municipality_id, address_street, phone, email, opening_hours, description,
  data_origin, verification_status, is_published)
values (${q(pendingEst)}, 'Clínica Demonstrativa Sul', (select id from establishment_types where slug = 'clinica-especializada'),
  ${q(mun('Colorado do Oeste').id)}, 'Endereço demonstrativo — não é um local real', '69000000199', 'sul@exemplo.invalid',
  'Segunda a sexta (demonstrativo)', 'Cadastro demonstrativo aguardando análise.', 'demonstrativo', 'pendente', false);`)
  out.push(`insert into change_requests (request_type, entity_id, payload, requester_name, requester_email)
values ('novo_estabelecimento', ${q(pendingEst)}, '{"name": "Clínica Demonstrativa Sul", "demo": true}'::jsonb, 'Responsável demonstrativo', 'sul@exemplo.invalid');`)
  out.push(`insert into change_requests (request_type, entity_id, payload, requester_name, requester_email)
values ('atualizacao_profissional', ${q(uuidFrom('demo:prof:1'))},
  '{"changes": {"phone": "6900000777", "bio": "Atualização demonstrativa de apresentação."}, "message": "Troquei de telefone (demonstrativo).", "demo": true}'::jsonb,
  'Rafael Antunes', 'rafael.antunes@exemplo.invalid');`)

  // Campanhas, cupons e publicidade (identificados como patrocinados e demonstrativos)
  const camp1 = uuidFrom('demo:campaign:1')
  const camp2 = uuidFrom('demo:campaign:2')
  out.push(`insert into campaigns (id, title, description, establishment_id, specialty_id, municipality_id, starts_at, ends_at, status,
  is_sponsored, responsible_note, data_origin) values
  (${q(camp1)}, 'Mês da saúde ocular', 'Campanha demonstrativa: desconto em consultas oftalmológicas particulares durante o período.',
   ${q(estId('ari'))}, ${spec('oftalmologia')}, ${q(mun('Ariquemes').id)}, current_date - 3, current_date + 60, 'ativa', true,
   'Responsável técnica: Dra. Camila Duarte — MÉDICA — CRM-RO DEMO-0017 — Oftalmologia, RQE DEMO-R00170 (demonstrativo)', 'demonstrativo'),
  (${q(camp2)}, 'Semana da saúde da mulher', 'Campanha demonstrativa: desconto em consulta ginecológica particular.',
   ${q(estId('jaru'))}, ${spec('ginecologia-e-obstetricia')}, ${q(mun('Jaru').id)}, current_date - 1, current_date + 30, 'ativa', true,
   'Responsável técnica: Dra. Natália Pires — MÉDICA — CRM-RO DEMO-0027 — Ginecologia e obstetrícia, RQE DEMO-R00270 (demonstrativo)', 'demonstrativo');`)
  out.push(`insert into coupons (code, campaign_id, establishment_id, service_description, discount_type, discount_value, rules,
  valid_from, valid_until, max_uses, data_origin) values
  ('VISAO-DEMO10', ${q(camp1)}, ${q(estId('ari'))}, 'Consulta oftalmológica particular', 'percentual', 10,
   'Cupom demonstrativo. Desconto simples, sem vínculo a outros produtos ou serviços (Res. CFM 2.336/2023, art. 9º, VIII).',
   current_date - 3, current_date + 60, 100, 'demonstrativo'),
  ('MULHER-DEMO', ${q(camp2)}, ${q(estId('jaru'))}, 'Consulta ginecológica particular', 'valor_fixo', 30,
   'Cupom demonstrativo. Desconto simples, sem vínculo a outros produtos ou serviços.', current_date - 1, current_date + 30, 50, 'demonstrativo');`)
  out.push(`insert into advertisements (title, body, advertiser_name, placement, target_url, municipality_id, starts_at, ends_at,
  responsible_note, data_origin) values
  ('Clínica Demonstrativa Centro', 'Espaço publicitário demonstrativo. Anúncios são sempre identificados e não alteram a ordem dos resultados.',
   'Clínica Demonstrativa Centro', 'home_destaque', null, ${q(mun('Porto Velho').id)}, current_date - 1, current_date + 90,
   'Diretor técnico: Dr. Marcos Vieira — MÉDICO — CRM-RO DEMO-0005 (demonstrativo)', 'demonstrativo'),
  ('Centro de Reabilitação Demonstrativo Jaru', 'Espaço publicitário demonstrativo nos resultados de busca.',
   'Centro de Reabilitação Demonstrativo Jaru', 'resultados_lateral', null, ${q(mun('Jaru').id)}, current_date - 1, current_date + 90,
   'Responsável técnica: Carla Monteiro — CREFITO DEMO-0057 (demonstrativo)', 'demonstrativo'),
  ('Consultório Demonstrativo Jaru', 'Espaço publicitário demonstrativo acima da lista. A lista continua ordenada só por distância.',
   'Consultório Demonstrativo Jaru', 'resultados_topo', null, ${q(mun('Jaru').id)}, current_date - 1, current_date + 90,
   'Responsável técnica: Dra. Natália Pires — MÉDICA — CRM-RO DEMO-0027 — Ginecologia e obstetrícia, RQE DEMO-R00270 (demonstrativo)', 'demonstrativo'),
  ('Clínica Demonstrativa Centro', 'Espaço publicitário demonstrativo em páginas de perfil. Não indica relação com o perfil exibido.',
   'Clínica Demonstrativa Centro', 'perfil', null, ${q(mun('Porto Velho').id)}, current_date - 1, current_date + 90,
   'Diretor técnico: Dr. Marcos Vieira — MÉDICO — CRM-RO DEMO-0005 (demonstrativo)', 'demonstrativo');`)

  out.push('commit;\n')
  return out.join('\n\n')
}
