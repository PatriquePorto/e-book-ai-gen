function slugify(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64)
}

export function ebookFileName(title) {
  return `${slugify(title) || 'ebook'}.html`
}

function htmlBlob(html) {
  return new Blob([html], { type: 'text/html;charset=utf-8' })
}

export function downloadHtmlFile(html, title) {
  const url = URL.createObjectURL(htmlBlob(html))
  const anchor = document.createElement('a')

  anchor.href = url
  anchor.download = ebookFileName(title)
  anchor.rel = 'noopener'
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()

  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function printHtmlDocument(html, title) {
  const clean = String(html || '').replace(
    /<script[\s\S]*?<\/script>/gi,
    '',
  )
  const iframe = document.createElement('iframe')
  iframe.setAttribute('aria-hidden', 'true')
  iframe.title = title ? `Impressão de ${title}` : 'Impressão do e-book'
  iframe.style.position = 'fixed'
  iframe.style.right = '0'
  iframe.style.bottom = '0'
  iframe.style.width = '0'
  iframe.style.height = '0'
  iframe.style.border = '0'
  iframe.style.visibility = 'hidden'
  document.body.appendChild(iframe)

  const remove = () => {
    setTimeout(() => iframe.remove(), 1500)
  }

  const trigger = () => {
    try {
      iframe.contentWindow?.focus()
      iframe.contentWindow?.print()
    } finally {
      remove()
    }
  }

  const doc = iframe.contentDocument
  if (!doc) {
    iframe.remove()
    return false
  }

  doc.open()
  doc.write(clean)
  doc.close()

  if (doc.readyState === 'complete') {
    setTimeout(trigger, 300)
  } else {
    iframe.addEventListener('load', () => setTimeout(trigger, 300), {
      once: true,
    })
  }

  return true
}

function escapeAttribute(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export function openHtmlInNewTab(html) {
  // Keep the generated document inside a sandboxed iframe even when opened in
  // a new tab. A blob URL alone would inherit this app's origin, giving the
  // AI-generated markup access to the session token in localStorage.
  const sandbox = /<script[\s>]/i.test(html)
    ? 'allow-scripts allow-popups'
    : 'allow-popups'
  const wrapper = `<!DOCTYPE html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Prévia do e-book</title>
    <style>
      html, body { margin: 0; height: 100%; background: #fff; }
      iframe { display: block; width: 100%; height: 100%; border: 0; }
    </style>
  </head>
  <body>
    <iframe
      sandbox="${sandbox}"
      referrerpolicy="no-referrer"
      title="Prévia do e-book"
      srcdoc="${escapeAttribute(html)}"
    ></iframe>
  </body>
</html>`

  const wrapperUrl = URL.createObjectURL(htmlBlob(wrapper))
  const tab = window.open(wrapperUrl, '_blank')

  if (!tab) {
    URL.revokeObjectURL(wrapperUrl)
    return false
  }

  try {
    tab.opener = null
  } catch {
    // Some browsers expose a restricted WindowProxy for new tabs.
  }
  setTimeout(() => URL.revokeObjectURL(wrapperUrl), 60000)

  return true
}
