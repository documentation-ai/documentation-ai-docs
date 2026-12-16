/*
 * Client-side navigation for the docs homepage's own links.
 *
 * The homepage's buttons, drawn cards and migration links are plain HTML in
 * getting-started/introduction.mdx (inside elements with the `dh-home` class),
 * so a click on one loads the whole page again, where the platform's own links
 * (the sidebar, Cards) change page in place. This sends a plain left-click on
 * one of those links to docs pages through the platform's router instead, so
 * they behave like every other link in the docs.
 *
 * Left alone: links to other sites or outside /docs, links that open a new tab
 * or download, and clicks with a modifier key (to open in a new tab). If the
 * router is not there, the link loads as it always did.
 */
(() => {
  if (window.__daiHomeLinks) return
  window.__daiHomeLinks = true

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

    const link = event.target instanceof Element ? event.target.closest('a[href]') : null
    if (!link || !link.closest('.dh-home')) return
    if ((link.target && link.target !== '_self') || link.hasAttribute('download')) return

    const url = new URL(link.href, window.location.href)
    if (url.origin !== window.location.origin || !url.pathname.startsWith('/docs/')) return

    const router = window.next && window.next.router
    if (!router || typeof router.push !== 'function') return

    event.preventDefault()
    router.push(url.pathname + url.search + url.hash)
  })
})()
