import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'

// Abertura animada: toca ao abrir o site pelo endereço principal (uma vez por aba), termina com a logo
// original subindo até o cabeçalho e o site aparecendo sozinho. Pode ser pulada, respeita o movimento
// reduzido e nunca pede a localização.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __geoCalls: number }
    w.__geoCalls = 0
    const g = navigator.geolocation
    if (!g) return
    g.getCurrentPosition = () => { w.__geoCalls++ }
    g.watchPosition = () => { w.__geoCalls++; return 0 }
  })
})

function collectErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  return errors
}

const geoCalls = (page: Page) => page.evaluate(() => (window as unknown as { __geoCalls: number }).__geoCalls)
const LOGO = '/brand/perto-ponto-logo-original.jpg'

test('abre o site com a abertura, a logo sobe ao cabeçalho e o site aparece sozinho', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('/')
  const intro = page.locator('.ppi')
  await expect(intro).toBeVisible()
  await expect(page.getByRole('button', { name: 'Pular introdução' })).toBeVisible()
  // sem botões de entrar ou de ver de novo: o site abre sozinho
  await expect(page.getByRole('button', { name: /Entrar no Perto Ponto|Ver novamente|Ver animação/ })).toHaveCount(0)

  await expect(intro).toHaveAttribute('data-estado', 'saindo', { timeout: 30_000 })
  await expect(intro).toHaveCount(0, { timeout: 10_000 })
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('heading', { name: /Encontre atendimento/ })).toBeVisible()
  const header = page.locator('[data-brand-logo="header"]')
  await expect(header).toBeVisible()
  await expect(header.locator('image')).toHaveAttribute('href', LOGO)
  expect(await geoCalls(page)).toBe(0)
  expect(errors).toEqual([])

  // recarregar na mesma aba não repete a abertura
  await page.reload()
  await expect(page.getByRole('heading', { name: /Encontre atendimento/ })).toBeVisible()
  await expect(intro).toHaveCount(0)
})

test('pular (botão ou Esc) vai direto ao site', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Pular introdução' }).click()
  await expect(page.locator('.ppi')).toHaveCount(0, { timeout: 15_000 })
  await expect(page.getByRole('heading', { name: /Encontre atendimento/ })).toBeVisible()

  // /intro força a abertura de novo (para revisão) e segue para a página inicial
  await page.goto('/intro')
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('button', { name: 'Pular introdução' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.ppi')).toHaveCount(0, { timeout: 15_000 })
  await expect(page.getByRole('heading', { name: /Encontre atendimento/ })).toBeVisible()
  expect(await geoCalls(page)).toBe(0)
})

test('links diretos para outras páginas não passam pela abertura', async ({ page }) => {
  await page.goto('/especialidades')
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
  await expect(page.locator('.ppi')).toHaveCount(0)
})

test('movimento reduzido: sem animação, a logo aparece e o site abre em seguida', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('.ppi')).toHaveAttribute('data-modo', 'estatico')
  await expect(page.getByRole('img', { name: 'Perto Ponto' }).first()).toBeVisible()
  await expect(page.getByRole('button', { name: /som/i })).toHaveCount(0)
  await expect(page.locator('.ppi')).toHaveCount(0, { timeout: 30_000 })
  await expect(page.getByRole('heading', { name: /Encontre atendimento/ })).toBeVisible()
})

test('som: o botão liga e desliga, e a escolha fica guardada', async ({ page }) => {
  await page.goto('/')
  const btn = page.locator('.ppi__sound')
  await expect(btn).toBeVisible()
  const before = await btn.getAttribute('aria-pressed')
  await btn.click()
  await expect(btn).toHaveAttribute('aria-pressed', before === 'true' ? 'false' : 'true')
  if (before === 'true') expect(await page.evaluate(() => localStorage.getItem('pp-abertura-som'))).toBe('desligado')
})

test('quadro final (revisão): só o arquivo original aparece, e a cena cabe no celular', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  const page = await ctx.newPage()
  await page.goto('/intro?quadro=fim')
  await expect(page.locator('.ppi')).toHaveAttribute('data-estado', 'fim')
  const logo = page.locator('.ppi__logo')
  const box = await logo.boundingBox()
  expect(box && box.x >= 0 && box.x + box.width <= 390).toBeTruthy()
  await expect(page.getByText('A saúde mais perto de você.').first()).toBeInViewport()
  await expect(page.locator('[data-a="full"] image')).toHaveAttribute('href', LOGO)
  expect(await page.locator('[data-a="parts"]').evaluate((el) => getComputedStyle(el).opacity)).toBe('0')
  expect(await page.locator('[data-a="full"]').evaluate((el) => getComputedStyle(el).opacity)).toBe('1')
  await ctx.close()
})

test('o arquivo da logo publicado é idêntico ao original enviado pela marca', async ({ request }) => {
  const res = await request.get(LOGO)
  expect(res.ok()).toBeTruthy()
  const served = createHash('sha256').update(await res.body()).digest('hex')
  const source = readFileSync(new URL('../../src/intro/logo.ts', import.meta.url), 'utf8').match(/LOGO_SHA256 = '([0-9a-f]{64})'/)?.[1]
  expect(served).toBe(source)
})
