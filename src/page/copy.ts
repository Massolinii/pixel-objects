/** A button that copies the code shown in `source`. */
export function copyButton(button: HTMLButtonElement, source: Element) {
  let timer = 0
  const reset = () => { clearTimeout(timer); button.textContent = 'Copy code' }
  button.addEventListener('click', async () => {
    reset()
    try {
      await navigator.clipboard.writeText(source.textContent!)
      button.textContent = 'Copied'
    } catch {
      // The browser said no: select the code, so that it can be copied by hand.
      getSelection()?.selectAllChildren(source)
      button.textContent = 'Now press copy'
    }
    timer = window.setTimeout(reset, 2000)
  })
  return reset
}
