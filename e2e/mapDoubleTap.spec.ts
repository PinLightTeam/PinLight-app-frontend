import type { Page } from '@playwright/test'
import { expect, openApp, test } from './support/fixtures'

const position = { x: 95, y: 240 }

async function setDoubleTapAction(page: Page, action: 'zoom' | 'create-mark', current: string) {
  await page.getByRole('button', { name: 'Настройки' }).click()
  const select = page.getByRole('combobox', { name: 'Двойной тап по карте' })
  await expect(select).toHaveValue(current)
  await select.selectOption(action)
  await page.locator('.settings .button-back').click()
  await expect(page.locator('.settings')).toBeHidden()
}

async function doubleTap(page: Page) {
  const canvas = page.locator('.maplibregl-canvas')
  await canvas.click({ position, trial: true })
  const box = (await canvas.boundingBox())!
  const session = await page.context().newCDPSession(page)
  const touchPoints = [{ x: box.x + position.x, y: box.y + position.y }]
  const startedAt = Date.now() / 1000
  for (let i = 0; i < 2; i++) {
    const timestamp = startedAt + i * 0.1
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints, timestamp })
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [], timestamp: timestamp + 0.03 })
  }
  await session.detach()
}

test('двойное нажатие приближает карту или запускает создание метки по настройке', async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: 'exp_mark_menu_style', value: 'off', url: baseURL! }])
  await openApp(page)
  const canvas = page.locator('.maplibregl-canvas')
  const zoomLevel = page.locator('.map-controls__zoom-value')
  const markForm = page.getByRole('heading', { name: 'Новая метка' })
  await expect(zoomLevel).toHaveText('15')

  await canvas.dblclick({ position })
  await expect(zoomLevel).toHaveText('16')
  await expect(markForm).toBeHidden()
  await doubleTap(page)
  await expect(zoomLevel).toHaveText('17')
  await expect(markForm).toBeHidden()

  await setDoubleTapAction(page, 'create-mark', 'zoom')
  await canvas.dblclick({ position })
  await expect(markForm).toBeVisible()
  await expect(zoomLevel).toHaveText('17')

  await page.reload()
  await expect(zoomLevel).toHaveText('15')
  await doubleTap(page)
  await expect(markForm).toBeVisible()
  await expect(zoomLevel).toHaveText('15')

  await page.reload()
  await expect(zoomLevel).toHaveText('15')
  await setDoubleTapAction(page, 'zoom', 'create-mark')
  await doubleTap(page)
  await expect(zoomLevel).toHaveText('16')
  await expect(markForm).toBeHidden()
})

test('неизвестное действие включает зум, а создание метки предлагает гостю войти', async ({ page, context, baseURL }) => {
  await context.clearCookies({ name: 'token' })
  await context.addCookies([{ name: 'map_ctrl_double_tap_action', value: 'unknown', url: baseURL! }])
  await openApp(page)
  const canvas = page.locator('.maplibregl-canvas')
  const zoomLevel = page.locator('.map-controls__zoom-value')
  const loginPrompt = page.getByText('Войдите, чтобы ставить свои метки')
  await canvas.dblclick({ position })
  await expect(zoomLevel).toHaveText('16')
  await expect(loginPrompt).toBeHidden()

  await setDoubleTapAction(page, 'create-mark', 'zoom')
  await doubleTap(page)
  await expect(loginPrompt).toBeVisible()
  await expect(zoomLevel).toHaveText('16')
})
