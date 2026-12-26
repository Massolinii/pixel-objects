import { Element } from './pixels'

/** Goes in the style of every object that is a control. Its words are on the page, so they have the colour of the page. */
export const CONTROL = `
  :host { color: inherit; }
  :host(:disabled) { opacity: .5; }
  :host(:disabled) * { cursor: not-allowed; }
  .words[hidden] { display: none; }
`
/** The words of a control are its label. Without them their place goes away. */
export const WORDS = '<span class="words"><slot></slot></span>'

/**
 * What the objects of a form have in common. Each one sends its value with its `name`, can be `disabled`, alone or by the fieldset around it,
 * and goes back to how it started when the form is reset. A label that nobody sees goes in `label`.
 */
export abstract class Control extends Element {
  static formAssociated = true
  protected readonly internals = this.attachInternals()
  /** The attribute that changes when someone uses it. */
  protected get kept() { return 'value' }
  private first: string | null = null
  private started = false

  get form() { return this.internals.form }
  get validity() { return this.internals.validity }
  get validationMessage() { return this.internals.validationMessage }
  get willValidate() { return this.internals.willValidate }
  checkValidity() { return this.internals.checkValidity() }
  reportValidity() { return this.internals.reportValidity() }

  get name() { return this.getAttribute('name') ?? '' }
  set name(name) { this.setAttribute('name', name) }
  get disabled() { return this.hasAttribute('disabled') }
  set disabled(disabled) { this.toggleAttribute('disabled', Boolean(disabled)) }
  get required() { return this.hasAttribute('required') }
  set required(required) { this.toggleAttribute('required', Boolean(required)) }

  /** Where there are many to choose from, it starts from the chosen one, as with the Tab key. */
  focus(options?: FocusOptions) {
    const chosen = this.shadowRoot!.querySelector<HTMLElement>('input:checked')
    if (chosen) chosen.focus(options)
    else super.focus(options)
  }

  connectedCallback() {
    if (!this.started) this.first = this.getAttribute(this.kept)
    this.started = true
    this.update()
  }
  attributeChangedCallback() { if (this.isConnected) this.update() }
  formDisabledCallback() { if (this.isConnected) this.update() }
  formResetCallback() { this.keep(this.first) }
  /** The browser fills the form again, after going back to a page. */
  formStateRestoreCallback(state: unknown) { if (typeof state === 'string') this.keep(state) }

  protected keep(value: string | null) {
    if (value === null) this.removeAttribute(this.kept)
    else this.setAttribute(this.kept, value)
  }
  /** Hides the place of the words while there are none. */
  protected listen(root: ShadowRoot) {
    const slot = root.querySelector('slot')!
    const look = () => { slot.parentElement!.hidden = !slot.assignedNodes().some(node => node.textContent!.trim() || node.nodeType === 1) }
    slot.addEventListener('slotchange', look)
    look()
  }
  /** Gives the native field inside its name, its state and the rules of the form. */
  protected follow(input: HTMLInputElement) {
    input.ariaLabel = this.getAttribute('label')
    input.disabled = this.matches(':disabled')
    input.required = this.required
  }
  /** Tells the form what the native field says about itself. */
  protected judge(input: HTMLInputElement) { this.internals.setValidity(input.validity, input.validationMessage, input) }
  /** The `input` of the native field gets out by itself; what happens elsewhere has to send its own. */
  protected tell(also?: 'input') {
    if (also) this.dispatchEvent(new Event(also, { bubbles: true, composed: true }))
    this.dispatchEvent(new Event('change', { bubbles: true }))
  }
  protected abstract update(): void
}
