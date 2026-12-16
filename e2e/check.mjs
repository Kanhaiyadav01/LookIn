import { chromium, expect } from '@playwright/test'
import { existsSync, mkdirSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import { format, subDays } from 'date-fns'
const browser = await chromium.launch({ channel: 'chrome' })
const out = 'test-results'
mkdirSync(out, { recursive: true })
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.setDefaultTimeout(4500)
  const root = 'http://localhost:5173/'
  await page.route(root + '**', (r) => {
    const path = resolve('dist', '.' + new URL(r.request().url()).pathname)
    return r.fulfill({
      path:
        path.startsWith(resolve('dist') + sep) && existsSync(path)
          ? path
          : resolve('dist', 'index.html'),
    })
  })
  const btn = (name) => page.getByRole('button', { name, exact: true }).first()
  const go = async (name) =>
    page.getByRole('link', { name, exact: true }).first().click()
  const shot = async (name) => {
    await page.waitForTimeout(300)
    await page.screenshot({ path: out + '/' + name + '.png' })
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      name + ' page overflow',
    ).toBeTruthy()
  }
  await page.goto(root)
  const moon = page.getByRole('button', { name: 'Light up the moon' })
  const fox = page.locator('.fox-hills')
  await expect(moon).toBeHidden()
  await fox.click()
  await expect(fox.locator('.fox-heart')).toBeAttached()
  await expect(page).toHaveURL(root)
  const footer = page.getByRole('contentinfo')
  await footer.scrollIntoViewIfNeeded()
  await footer
    .locator('img[src="/rolling-hills.webp"]')
    .evaluate((img) => img.decode())
  await shot('footer')
  await footer.getByRole('link', { name: 'FAQs' }).click()
  await expect(page.locator('#faq h2')).toBeInViewport()
  const questions = page.locator('#faq summary')
  const answers = page.locator('#faq details[open]')
  await expect(questions).toHaveCount(8)
  await expect(answers).toHaveCount(1)
  await expect(answers.first()).toContainText('Is LockIn free?')
  await questions.nth(1).focus()
  await page.keyboard.press('Enter')
  await expect(answers).toHaveCount(1)
  await expect(answers.first()).toContainText(
    'How do I set up my first routine?',
  )
  await questions.nth(4).click()
  await expect(answers).toHaveCount(2)
  await questions.nth(4).press('Space')
  await expect(answers).toHaveCount(1)
  await footer.getByRole('link', { name: 'Back to top' }).click()
  await expect(page.locator('.hero h1')).toBeInViewport()
  await btn('Complete Morning walk').click()
  expect(await page.evaluate(() => localStorage.length)).toBe(0)
  await btn('Start tracking').click()
  await page
    .getByLabel('Tracking start date')
    .fill(format(subDays(new Date(), 3), 'yyyy-MM-dd'))
  await btn('Open dashboard').click()
  const quote = page.locator('.daily-quote')
  await expect(quote).toHaveText(/^“.+”$/)
  const todaysQuote = await quote.innerText()
  await btn('Complete DSA').click()
  await page.reload()
  await expect(quote).toHaveText(todaysQuote)
  await expect(btn('Complete DSA')).toHaveAttribute('aria-pressed', 'true')
  await shot('dashboard')
  await go('Today')
  await btn('Previous day').click()
  await btn('Complete DSA').click()
  await expect(btn('Complete DSA')).toHaveAttribute('aria-pressed', 'true')
  await btn('Today').click()
  await btn('Miss Aptitude').click()
  await btn('Add reason').click()
  await page.getByLabel('Reason (optional)').fill('Travel')
  await btn('Done').click()
  await go('Habits')
  await btn('New habit').click()
  await page.getByLabel('Habit name').fill('Practice piano')
  await btn('Create habit').click()
  await btn('Edit Practice piano').click()
  await page.getByLabel('Habit name').fill('Piano')
  await btn('Save changes').click()
  await btn('Archive Piano').click()
  await btn('Restore Piano').click()
  await go('Analytics')
  await expect(page.getByText('Piano', { exact: true }).last()).toBeVisible()
  await shot('analytics')
  await go('Journal')
  await page.getByLabel('Daily intention').fill('Read more')
  await btn('Weekly').click()
  await page.getByLabel('Biggest challenge').fill('Time')
  await page.reload()
  await expect(page.getByLabel('Daily intention')).toHaveValue('Read more')
  await go('Settings')
  const csvDownload = page.waitForEvent('download')
  await btn('Export CSV').click()
  expect((await csvDownload).suggestedFilename()).toMatch(/\.csv$/)
  await page.locator('#restore').setInputFiles({
    name: 'broken.json',
    mimeType: 'application/json',
    buffer: Buffer.from('broken'),
  })
  await expect(page.getByRole('status')).toContainText('unchanged')
  const pending = page.waitForEvent('download')
  await btn('Export JSON').click()
  const download = await pending
  await download.saveAs(out + '/backup.json')
  await btn('Reset tracking history').click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Reset tracking history' })
    .click()
  await page.locator('#restore').setInputFiles(out + '/backup.json')
  await btn('Replace and restore').click()
  await expect(page.getByText('Backup restored.')).toBeVisible()
  await btn('Use dark theme').click()
  await page.goto(root)
  await expect(btn('Complete DSA')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('html')).toHaveClass(/dark/)
  await shot('dark')
  await moon.focus()
  await page.keyboard.press('ArrowRight')
  const star = page.getByRole('button', { name: 'Twinkle star 1', exact: true })
  await expect(star).toBeFocused()
  await star.press('Space')
  await expect(star.locator('.sky-flash')).toBeAttached()
  const starBody = star.locator('.sky-body')
  const start = await starBody.boundingBox()
  const x = start.x + start.width / 2
  const y = start.y + start.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 80, y + 35)
  const movedBy = async () =>
    Math.round((await starBody.boundingBox()).x - start.x)
  await expect.poll(movedBy).toBe(80)
  await page.mouse.up()
  await expect.poll(movedBy).toBe(0)
  await page.locator('aside .fox-sidebar').click()
  await expect(page.locator('aside .fox-heart')).toBeAttached()
  await page.setViewportSize({ width: 1280, height: 630 })
  const sidebar = page.locator('aside')
  await expect(sidebar.locator('.side-landscape')).toBeInViewport({ ratio: 1 })
  await btn('Collapse sidebar').click()
  await expect(sidebar.getByText('Workspace')).toBeHidden()
  await expect(sidebar.getByRole('link', { name: 'Today' })).toBeVisible()
  await btn('Expand sidebar').click()
  await expect(sidebar.getByText('Workspace')).toBeVisible()
  await page.setViewportSize({ width: 390, height: 844 })
  await btn('Open menu').click()
  await expect(sidebar).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(sidebar).toBeHidden()
  await btn('Use light theme').click()
  await expect(moon).toBeHidden()
  await shot('phone')
  for (const section of [
    'Calendar',
    'Today',
    'Journal',
    'Analytics',
    'Habits',
    'Settings',
  ]) {
    await btn('Open menu').click()
    await go(section)
    if (section === 'Calendar') {
      await btn('Month').click()
      const cell = page.locator('tbody tr').first().locator('td.current button')
      await expect(cell).toHaveClass(/completed/)
      await cell.click()
      await expect(cell).toHaveClass(/missed/)
      await cell.click()
      await expect(cell).toHaveClass(/pending/)
      await cell.click()
      await expect(cell).toHaveClass(/completed/)
    }
    if (section === 'Journal')
      await expect(page.getByLabel('Daily intention')).toHaveValue('Read more')
    await shot(section)
  }
  await page.goto(root + 'welcome')
  await btn('Use dark theme').click()
  await expect(moon).toBeInViewport()
  await expect(fox).toBeInViewport()
  await shot('dark-landing')
  await footer.scrollIntoViewIfNeeded()
  await shot('phone-footer-dark')
  await page.evaluate(() => localStorage.clear())
  await page.goto(root)
  await btn('Start tracking').click()
  await page.getByText('Start empty').click()
  await btn('Open dashboard').click()
  await expect(
    page.getByText('No habits scheduled for this day.', { exact: false }),
  ).toBeVisible()
  await page.evaluate(() => localStorage.setItem('lockin-data', 'bad JSON'))
  await page.reload()
  await expect(page.getByText('Storage needs attention')).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('lockin-data'))).toBe(
    'bad JSON',
  )
  expect(errors).toEqual([])
  console.log('Desktop, mobile, backup, and recovery checks passed.')
} finally {
  await browser.close()
}
