/*
 * Copy buttons. Any element with a `data-copy` attribute copies that text to
 * the clipboard when clicked, then carries `data-copied` for two seconds, so
 * CSS can show that it worked (the docs homepage swaps its copy icon for a
 * check). While it does, a `data-copied-label` on the button replaces its
 * `aria-label`, and a `data-copy-label` inside it replaces that element's
 * text.
 *
 * Used by the setup prompt on the docs homepage
 * (getting-started/introduction.mdx). One listener on the document, so it
 * works for buttons rendered after the script loads, including pages reached
 * by client-side navigation.
 */
(() => {
  if (window.__daiCopyButtons) return
  window.__daiCopyButtons = true

  const RESET_MS = 2000

  // Swap an attribute or text for its "copied" form, and return a function that puts it back.
  const swap = (read, write, next) => {
    const before = read()
    write(next)
    return () => write(before)
  }

  document.addEventListener('click', async (event) => {
    const button = event.target instanceof Element ? event.target.closest('[data-copy]') : null
    if (!button) return
    event.preventDefault()

    try {
      await navigator.clipboard.writeText(button.getAttribute('data-copy') || '')
    } catch {
      // Clipboard access denied: the text stays on the page to copy by hand.
      return
    }

    // A second click inside the two seconds restarts the timer rather than stacking swaps.
    if (button.__daiCopyReset) button.__daiCopyReset()

    const undo = []
    const ariaNext = button.getAttribute('data-copied-label')
    if (ariaNext) {
      undo.push(swap(() => button.getAttribute('aria-label'), (v) => button.setAttribute('aria-label', v), ariaNext))
    }
    const label = button.querySelector('[data-copy-label]')
    if (label) {
      undo.push(swap(() => label.textContent, (v) => { label.textContent = v }, label.getAttribute('data-copy-label')))
    }
    button.setAttribute('data-copied', '')

    const reset = () => {
      clearTimeout(button.__daiCopyTimer)
      undo.forEach((fn) => fn())
      button.removeAttribute('data-copied')
      button.__daiCopyReset = null
    }
    button.__daiCopyReset = reset
    button.__daiCopyTimer = setTimeout(reset, RESET_MS)
  })
})()
