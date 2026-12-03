// UI tests (jsdom): jest-dom matchers on the global expect (typed by
// @types/jest in each UI package), cleanup, and the browser APIs the design
// system uses that jsdom lacks.
import '@testing-library/jest-dom'
import { cleanup, configure } from '@testing-library/react'

// Page tests render whole pages, whose first render takes longer in jsdom than
// the default 1 s that findBy* waits.
configure({ asyncUtilTimeout: 5000 })

afterEach(() => cleanup())

if (!window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent: () => false,
  })
}

if (!globalThis.ResizeObserver) {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
}

// Layout and pointer APIs jsdom doesn't implement: the design system scrolls a
// segmented button into view, and Radix menus capture the pointer.
Element.prototype.scrollIntoView ??= function scrollIntoView() {}
Element.prototype.hasPointerCapture ??= () => false
Element.prototype.setPointerCapture ??= () => {}
Element.prototype.releasePointerCapture ??= () => {}
window.scrollTo ??= () => {}
