import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/tests/forms.html')
  await page.getByRole('switch', { name: 'Sound' }).waitFor()
})

test('keyboard focus, validation, submission and reset', async ({ page }) => {
  const field = page.getByRole('switch', { name: 'Sound' })
  const form = page.locator('form')
  const value = () => form.evaluate((el: HTMLFormElement) => new FormData(el).get('sound'))
  expect(await form.evaluate((el: HTMLFormElement) => el.checkValidity())).toBe(false)
  await page.keyboard.press('Tab')
  await expect(field).toBeFocused()
  await page.keyboard.press('Space')
  expect(await value()).toBe('on')
  expect(await form.evaluate((el: HTMLFormElement) => el.checkValidity())).toBe(true)
  await page.getByRole('button', { name: 'Reset' }).click()
  await expect(field).not.toBeChecked()
  expect(await value()).toBeNull()
})

test('a disabled fieldset excludes the switch from submission', async ({ page }) => {
  await page.locator('form px-switch').click()
  await page.locator('fieldset').evaluate((el: HTMLFieldSetElement) => { el.disabled = true })
  await expect(page.getByRole('switch', { name: 'Sound' })).toBeDisabled()
  expect(await page.locator('form').evaluate((el: HTMLFormElement) => new FormData(el).has('sound'))).toBe(false)
})

for (const framework of ['React', 'Vue']) {
  test(framework + ' receives change events', async ({ page }) => {
    const host = page.locator('#' + framework.toLowerCase() + ' px-switch')
    await host.click()
    await expect(host).toHaveAttribute('data-state', 'true')
    await host.click()
    await expect(host).toHaveAttribute('data-state', 'false')
  })
}

test('removing an inactive radio leaves media keys with the active one', async ({ page }) => {
  // Exercise the media session lifecycle without audio playback or network requests.
  const ownership = await page.evaluate(() => {
    const handlers = new Map()
    const session = {
      metadata: null,
      setActionHandler(action: string, handler: unknown) {
        if (handler) handlers.set(action, handler)
        else handlers.delete(action)
      },
    }
    Object.defineProperty(navigator, 'mediaSession', { value: session })
    class SilentAudio extends EventTarget {
      paused = true
      async play() { this.paused = false; this.dispatchEvent(new Event('play')) }
      pause() { this.paused = true }
    }
    Object.defineProperty(window, 'Audio', { value: SilentAudio })
    function radio() {
      const element = document.createElement('px-radio') as HTMLElement & { play(): void }
      element.innerHTML = '<px-track src="test.mp3">Test</px-track>'
      document.body.append(element)
      element.play()
      return element
    }
    const first = radio()
    const second = radio()
    first.remove()
    const active = handlers.has('play')
    second.remove()
    return [active, handlers.size, session.metadata]
  })
  expect(ownership).toEqual([true, 0, null])
})
