/**
 * Turns admin tag HTML into DOM nodes that execute when inserted: <script> elements
 * from a <template> are inert, so each one is rebuilt with its attributes and code.
 * Whitespace-only text nodes are dropped; comments are kept (harmless, aid debugging).
 */
export function toInjectableNodes(doc: Document, html: string, tagId: string): Node[] {
  const template = doc.createElement('template')
  template.innerHTML = html
  const out: Node[] = []
  for (const node of Array.from(template.content.childNodes)) {
    if (node.nodeType === 3 && !node.textContent?.trim()) continue
    let result: Node = node
    if (node.nodeType === 1) {
      const el = node as Element
      result = el.tagName === 'SCRIPT' ? rebuildScript(doc, el) : el
      ;(result as Element).querySelectorAll?.('script').forEach((inner) => inner.replaceWith(rebuildScript(doc, inner)))
      ;(result as Element).setAttribute('data-ad-tag', tagId)
    }
    out.push(result)
  }
  return out
}

function rebuildScript(doc: Document, old: Element): HTMLScriptElement {
  const script = doc.createElement('script')
  for (const attr of Array.from(old.attributes)) script.setAttribute(attr.name, attr.value)
  script.text = old.textContent ?? ''
  return script
}
