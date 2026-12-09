import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'

// Introdução animada (/intro): abre sem esperar o banco, termina na logo original, pode ser pulada,
// respeita o movimento reduzido e nunca pede a localização.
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

test('toca até o quadro final com a logo original, sem erros e sem pedir localização', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('/intro')
  await expect(page.getByRole('button', { name: 'Pular introdução' })).toBeVisible()
  await expect(page.locator('.ppi')).toHaveAttribute('data-estado', 'fim', { timeout: 20_000 })
  await expect(page.getByRole('img', { name: 'Perto Ponto' })).toBeVisible()
  await expect(page.getByText('A saúde mais perto de você.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Entrar no Perto Ponto' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Pular introdução' })).toBeHidden()
  // a imagem exibida é o arquivo original, e só ele aparece no quadro final
  await expect(page.locator('[data-a="full"] image')).toHaveAttribute('href', '/brand/perto-ponto-logo-original.jpg')
  expect(await page.locator('[data-a="parts"]').evaluate((el) => getComputedStyle(el).opacity)).toBe('0')
  expect(await page.locator('[data-a="full"]').evaluate((el) => getComputedStyle(el).opacity)).toBe('1')
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
  expect(await geoCalls(page)).toBe(0)
  expect(errors).toEqual([])

  await page.getByRole('button', { name: 'Entrar no Perto Ponto' }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('heading', { name: /Encontre atendimento/ })).toBeVisible()
})

test('pular introdução leva ao início; Esc também', async ({ page }) => {
  await page.goto('/intro')
  await page.getByRole('button', { name: 'Pular introdução' }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('heading', { name: /Encontre atendimento/ })).toBeVisible()

  // voltar pelo histórico abre a introdução dentro do site já carregado
  await page.goBack()
  await expect(page).toHaveURL(/\/intro$/)
  await expect(page.getByRole('button', { name: 'Pular introdução' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page).toHaveURL(/\/$/)
  expect(await geoCalls(page)).toBe(0)
})

test('movimento reduzido: mostra o quadro final direto e só anima se a pessoa pedir', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/intro')
  const root = page.locator('.ppi')
  await expect(root).toHaveAttribute('data-estado', 'estatico')
  await expect(page.getByRole('button', { name: 'Entrar no Perto Ponto' })).toBeVisible()
  await expect(page.getByRole('img', { name: 'Perto Ponto' })).toBeVisible()
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a instanceof CSSAnimation === false).length)).toBe(0)

  await page.getByRole('button', { name: 'Ver animação' }).click()
  await expect(root).toHaveAttribute('data-modo', 'animado')
  await expect(root).toHaveAttribute('data-estado', 'fim', { timeout: 20_000 })
})

test('celular: a cena cabe na tela e termina com os botões visíveis', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  const page = await ctx.newPage()
  await page.goto('/intro?quadro=fim')
  await expect(page.locator('.ppi')).toHaveAttribute('data-estado', 'fim')
  const box = await page.getByRole('img', { name: 'Perto Ponto' }).boundingBox()
  expect(box && box.x >= 0 && box.x + box.width <= 390).toBeTruthy()
  await expect(page.getByRole('button', { name: 'Entrar no Perto Ponto' })).toBeInViewport()
  await expect(page.getByRole('button', { name: 'Ver novamente' })).toBeInViewport()
  await ctx.close()
})

test('o arquivo da logo publicado é idêntico ao original enviado pela marca', async ({ request }) => {
  const res = await request.get('/brand/perto-ponto-logo-original.jpg')
  expect(res.ok()).toBeTruthy()
  const served = createHash('sha256').update(await res.body()).digest('hex')
  const source = readFileSync(new URL('../../src/intro/logo.ts', import.meta.url), 'utf8').match(/LOGO_SHA256 = '([0-9a-f]{64})'/)?.[1]
  expect(served).toBe(source)
})
