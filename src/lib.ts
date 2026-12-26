/** The package: every object, with its styles and font inside. */
import font from '@fontsource/pixelify-sans/files/pixelify-sans-latin-500-normal.woff2?url&inline'
import objects from './objects/objects.css?inline'
import palettes from './objects/palettes.css?inline'
export * from './objects'

if (typeof document !== 'undefined' && !document.querySelector('style[data-pixel-objects]')) {
  const style = document.createElement('style')
  style.dataset.pixelObjects = ''
  style.textContent = `@font-face{font-family:'Pixelify Sans';font-weight:500;font-display:swap;src:url(${font}) format('woff2')}${objects}${palettes}`
  // First in the head, so that the styles of the page always win.
  document.head.prepend(style)
}
