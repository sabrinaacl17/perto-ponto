import { expect, test } from '@playwright/test'

// Fluxo da equipe no modo local: primeiro acesso -> aprovar cadastro ->
// conferir RQE -> a especialidade passa a aparecer na busca pública.
// Senha gerada só para este teste, num banco local descartável.
test('aprovação e conferência de RQE refletem na busca pública', async ({ page }) => {
  const password = `PertoPontoE2E${Date.now()}`

  await page.goto('/admin')
  await expect(page.getByRole('heading', { name: 'Primeiro acesso' })).toBeVisible()
  await page.getByLabel('Nome completo').fill('Equipe E2E')
  await page.getByLabel('E-mail').fill('e2e@perto-ponto.test')
  await page.getByLabel(/^Senha/).fill(password)
  await page.getByLabel(/^Confirme a senha/).fill(password)
  await page.getByRole('button', { name: 'Criar conta administrativa' }).click()
  await expect(page.getByRole('heading', { name: 'Indicadores territoriais' })).toBeVisible()

  // 1. Aprovar o cadastro pendente
  await page.getByRole('link', { name: /Solicitações/ }).click()
  await page.getByRole('row', { name: /Vitor Hugo Lins/ }).getByRole('button', { name: 'Analisar' }).click()
  const review = page.getByRole('dialog', { name: 'Novo profissional' })
  await expect(review.getByText(/confira o registro no conselho/i)).toBeVisible()
  await review.getByRole('button', { name: 'Aprovar e publicar' }).click()
  await expect(page.getByText('Solicitação analisada')).toBeVisible()

  // 2. Publicado, mas com RQE ainda não conferido: não aparece como neurologista.
  await page.goto('/buscar?onde=m%3A1100114&o=s%3Aneurologia')
  await expect(page.getByText('Não encontramos Neurologia cadastrado(a) em Jaru.')).toBeVisible()

  // 3. Conferir o RQE
  await page.goto('/admin/profissionais')
  await page.getByLabel('Buscar').fill('vitor')
  await page.getByRole('link', { name: 'Dr. Vitor Hugo Lins' }).click()
  await page.getByRole('button', { name: 'Conferir', exact: true }).click()
  await page.getByRole('dialog', { name: 'Conferir RQE' }).getByRole('button', { name: 'Conferido' }).click()
  await expect(page.getByText('Conferência do título registrada')).toBeVisible()

  // 4. Agora aparece em Jaru
  await page.goto('/buscar?onde=m%3A1100114&o=s%3Aneurologia')
  await expect(page.getByText('Em Jaru', { exact: true })).toBeVisible()
  await expect(page.getByText('Dr. Vitor Hugo Lins')).toBeVisible()

  // 5. O histórico registra a análise
  await page.goto('/admin/auditoria')
  await expect(page.getByText('Análise de solicitação').first()).toBeVisible()
})

test('rota administrativa não é acessível sem login', async ({ page }) => {
  await page.goto('/admin/profissionais')
  await expect(page.getByRole('heading', { name: /Primeiro acesso|Entrar/ })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Profissionais' })).toHaveCount(0)
})
