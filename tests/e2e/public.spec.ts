import { expect, test, type Page } from '@playwright/test'

// Conta chamadas à geolocalização: o site só pode pedir a localização após um clique.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    // a abertura animada já foi vista nesta aba (ela tem testes próprios em intro.spec.ts)
    sessionStorage.setItem('pp-abertura-vista', '1')
    const w = window as unknown as { __geoCalls: number }
    w.__geoCalls = 0
    const g = navigator.geolocation
    if (!g) return
    const get = g.getCurrentPosition.bind(g)
    const watch = g.watchPosition.bind(g)
    g.getCurrentPosition = (...a: Parameters<Geolocation['getCurrentPosition']>) => { w.__geoCalls++; return get(...a) }
    g.watchPosition = (...a: Parameters<Geolocation['watchPosition']>) => { w.__geoCalls++; return watch(...a) }
  })
})

function collectErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  return errors
}

test('página inicial abre, identifica dados demonstrativos e não pede localização sozinha', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /Encontre atendimento/ })).toBeVisible()
  await expect(page.getByText('Versão de demonstração', { exact: false })).toBeVisible()
  await expect(page.getByRole('combobox', { name: /O que você procura/ })).toBeVisible()
  await expect(page.getByRole('combobox', { name: /Onde você procura/ })).toBeVisible()
  await expect(page.getByRole('button', { name: 'ENCONTRAR ATENDIMENTO' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Dermatologia: escolher/ })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Usar minha localização atual' })).toBeVisible()
  expect(await page.evaluate(() => (window as unknown as { __geoCalls: number }).__geoCalls)).toBe(0)
  expect(errors).toEqual([])
})

test('Jaru + Neurologia: sem atendimento local, amplia o raio e informa distância em linha reta', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('/')
  // fluxo da página inicial: o que → onde → ENCONTRAR ATENDIMENTO
  const what = page.getByRole('combobox', { name: /O que você procura/ })
  await what.click()
  await what.pressSequentially('neurologia')
  await page.getByRole('option', { name: /^Neurologia\s*Especialidade/ }).click()
  await expect(page.getByText('Agora escolha o município')).toBeVisible()

  const where = page.getByRole('combobox', { name: /Onde você procura/ })
  await expect(where).toBeFocused()
  await where.pressSequentially('Jaru')
  await page.getByRole('option', { name: /^Jaru/ }).first().click()
  await page.getByRole('button', { name: 'ENCONTRAR ATENDIMENTO' }).click()

  await expect(page).toHaveURL(/\/buscar\?onde=m%3A1100114&o=s%3Aneurologia/)
  await expect(page.getByText('Não encontramos Neurologia cadastrado(a) em Jaru.')).toBeVisible()
  await expect(page.getByText(/km em linha reta/).first()).toBeVisible()
  await expect(page.getByText(/Agenda informada não é vaga disponível/)).toBeVisible()
  await expect(page.getByText(/nunca pagamento ou anúncio/)).toBeVisible()
  expect(errors).toEqual([])
})

test('busca por necessidade em linguagem simples orienta sem diagnosticar', async ({ page }) => {
  await page.goto('/buscar?onde=m%3A1100114&o=n%3Ador-de-cabeca')
  await expect(page.getByText(/192/).first()).toBeVisible()
})

for (const [path, heading] of [
  ['/especialidades', /O que cada área cuida/],
  ['/sobre', /A saúde mais perto de você/],
  ['/privacidade', /Privacidade/],
  ['/cadastro', /Seja encontrado/],
  ['/cadastro/profissional', /Cadastro de profissional de saúde/],
  ['/cadastro/estabelecimento', /Cadastro de estabelecimento/],
  ['/mapa', /Mapa da saúde em Rondônia/],
] as const) {
  test(`página ${path} abre sem erros`, async ({ page }) => {
    const errors = collectErrors(page)
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 }).filter({ hasText: heading }).first()).toBeVisible()
    expect(errors).toEqual([])
  })
}

test('explorador do corpo: sinal de alerta leva ao 192, e o caminho sem alerta leva à busca', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'EXPLORAR O CORPO' }).click()
  const explorer = page.locator('#explorador-corpo')
  await explorer.getByRole('button', { name: 'Tórax' }).first().click()
  await explorer.getByRole('button', { name: 'Dor ou aperto no peito' }).click()
  await explorer.getByRole('button', { name: 'Sim', exact: true }).click()
  const alert = explorer.getByRole('alert')
  await expect(alert.getByText('Ligue 192 agora (SAMU).')).toBeVisible()
  await expect(alert.getByRole('link', { name: 'Ligar para o 192' })).toHaveAttribute('href', 'tel:192')
  await expect(alert.getByRole('link', { name: 'SAMU 192 — Ministério da Saúde' })).toBeVisible()

  // "Respondi errado": volta à pergunta; respondendo "não" a todas, mostra especialidades e a busca
  await explorer.getByRole('button', { name: /Respondi errado/ }).click()
  for (let i = 0; i < 4; i++) await explorer.getByRole('button', { name: 'Não', exact: true }).click()
  await expect(explorer.getByText('Especialidades que podem avaliar')).toBeVisible()
  await expect(explorer.getByRole('link', { name: 'Cardiologia' })).toBeVisible()
  await expect(explorer.getByText('Em validação profissional')).toBeVisible()
  await explorer.getByRole('link', { name: /ENCONTRAR ATENDIMENTO/ }).click()
  await expect(page).toHaveURL(/\/buscar\?.*o=n%3Aproblemas-cardiacos/)
  expect(errors).toEqual([])
})

test('explorador do corpo: falta de ar vai direto ao 192, também pelo teclado', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'EXPLORAR O CORPO' }).click()
  const explorer = page.locator('#explorador-corpo')
  await explorer.getByRole('button', { name: 'Pulmões' }).first().focus()
  await page.keyboard.press('Enter')
  await explorer.getByRole('button', { name: 'Falta de ar' }).focus()
  await page.keyboard.press('Enter')
  await expect(explorer.getByText('Ligue 192 agora (SAMU).')).toBeVisible()
  await expect(explorer.getByText('Especialidades que podem avaliar')).toHaveCount(0)
})
