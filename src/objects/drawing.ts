import { BASE, Element, modelOf, name, paint, picture } from './pixels'

/** A finished drawing, measured in pixels of the kit. */
export interface Art { width: number; height: number; art: string }

/** The pictures of something that moves. The first one is for whoever prefers less motion. */
export const steps = (...pictures: string[]) => `<g class="steps${pictures.length}">${pictures.map(art => `<g class="step">${art}</g>`).join('')}</g>`

export const STEPS = `
  .step { visibility: hidden; }
  .step:first-child { visibility: visible; }
  .steps2 > .step { animation: step .7s steps(1) infinite; }
  .steps2 > .step:last-child { animation-delay: -.35s; }
  @keyframes step { 0% { visibility: visible; } 50%, 100% { visibility: hidden; } }
  @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
`

/** An object that is a drawing with some models, one colour to change and a name for screen readers. */
export function drawing<Name extends string>(models: Record<Name, () => Art>, color: string, style = '') {
  const done = new Map<Name, string>()
  const artOf = (model: Name) => {
    if (!done.has(model)) {
      const { width, height, art } = models[model]()
      done.set(model, picture(width, height, art))
    }
    return done.get(model)!
  }
  return class extends Element {
    static observedAttributes = ['model', 'color', 'label']

    constructor() {
      super()
      this.attachShadow({ mode: 'open' }).innerHTML = `<style>${BASE}${STEPS}${style}</style><span></span>`
    }

    connectedCallback() { this.update() }
    attributeChangedCallback() { if (this.isConnected) this.update() }

    update() {
      const span = this.shadowRoot!.querySelector('span')!
      name(span, this.getAttribute('label'))
      paint(span, color, this.getAttribute('color'))
      span.innerHTML = artOf(modelOf(this, models) as Name)
    }
  }
}
