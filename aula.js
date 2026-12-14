const $ = (selector) => document.querySelector(selector)
const all = (selector) => [...document.querySelectorAll(selector)]
export function node(tag, text, cls) {
  const el = document.createElement(tag)
  if (text !== undefined) el.textContent = text
  if (cls) el.className = cls
  return el
}

// Comportamentos compartilhados das aulas interativas. Cada página tem seu próprio histórico.
export function iniciarAula({ montarDesafio, onStep }) {
  const { get, save } = storage
  const page = document.body.dataset.page
  const steps = all('[data-step]')
  const key = page + ':step'
  let index = 0
  // Os endereços com # permitem compartilhar uma etapa sem depender do progresso local.
  function goTo(i, focus = false) {
    index = i
    const id = steps[i].dataset.step
    save(key, id)
    steps.forEach((button, n) => {
      button.setAttribute('aria-pressed', String(i === n))
      button.classList.toggle('past', n < i)
    })
    all('[data-part]').forEach((part) => (part.hidden = part.dataset.part !== id))
    const end = i === steps.length - 1
    $('.workspace').hidden = end
    $('#task').hidden = !end
    $('#prev').disabled = i === 0
    $('#next').hidden = end
    const destination = end ? $('.step-actions') : $('.lesson-nav .actions')
    destination.append($('#done'))
    $('#next').querySelector('span').textContent = i === steps.length - 2 ? 'Ir ao desafio' : 'Próxima etapa'
    $('#counter').textContent = 'Etapa ' + (i + 1) + ' de ' + steps.length
    onStep(id, focus)
    if (focus) {
      const title = end ? $('#task h2') : $('[data-part]:not([hidden]) h2')
      title.focus({ preventScroll: true })
      if ($('#etapas').getBoundingClientRect().top < 0) $('#etapas').scrollIntoView({ block: 'start' })
    }
  }
  function setStep(i) {
    history.replaceState(null, '', '#' + steps[i].dataset.step)
    goTo(i, true)
  }
  function restore() {
    const hash = location.hash.slice(1)
    const fromLink = steps.findIndex((step) => step.dataset.step === hash)
    const last = steps.findIndex((step) => step.dataset.step === get(key))
    goTo(fromLink !== -1 ? fromLink : Math.max(0, last))
    const target = document.getElementById(hash)
    if (target?.matches('details')) {
      target.open = true
      target.scrollIntoView()
    }
  }
  steps.forEach((b, i) => (b.onclick = () => setStep(i)))
  $('#prev').onclick = () => {
    if (index > 0) setStep(index - 1)
  }
  $('#next').onclick = () => setStep(index + 1)
  $('#passed').hidden = get(page + ':passed') !== 'yes'
  montarDesafio($('#exercise'), () => {
    save(page + ':passed', 'yes')
    $('#passed').hidden = false
  })
  window.addEventListener('hashchange', restore)
  restore()

  // Realce dos exemplos fixos da aula. O texto copiado é sempre o código puro.
  for (const pre of all('pre[data-file],pre[data-prompt],.lesson-content pre')) {
    prepararCodigo(pre)
  }
  lucide.createIcons()

  const note = $('#note')
  note.value = get(page + ':note') || ''
  function feedback(ok) {
    $('#saved').textContent = ok ? 'Salvo neste navegador' : 'Não foi possível salvar neste navegador'
  }
  note.oninput = () => feedback(save(page + ':note', note.value))
  function showRating(score) {
    all('[data-star]').forEach((btn) => {
      btn.classList.toggle('filled', Number(btn.dataset.star) <= score)
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.star) === score))
    })
  }
  showRating(Number(get(page + ':rating')))
  all('[data-star]').forEach(
    (btn) =>
      (btn.onclick = () => {
        const rating = btn.getAttribute('aria-pressed') === 'true' ? 0 : Number(btn.dataset.star)
        feedback(save(page + ':rating', rating))
        showRating(rating)
      }),
  )
}

export function prepararCodigo(pre) {
  const source = pre.textContent
  const wrap = node('div', undefined, 'editor')
  const bar = node('div', undefined, 'code-head')
  const copy = node('button')
  copy.innerHTML = '<i data-lucide="copy"></i><span>Copiar</span>'
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(source)
      copy.lastChild.textContent = 'Copiado!'
    } catch {
      const sel = window.getSelection()
      sel.selectAllChildren(pre)
      copy.lastChild.textContent = 'Texto selecionado'
    }
    setTimeout(() => (copy.lastChild.textContent = 'Copiar'), 2400)
  }
  const file = pre.dataset.file || 'index.js'
  const label = node('span')
  if (pre.dataset.prompt) label.append(pre.dataset.prompt)
  else label.append(node('b', file.endsWith('.css') ? '#' : file.endsWith('.html') ? '<>' : 'JS'), file)
  bar.append(label)
  bar.append(copy)
  pre.before(wrap)
  wrap.append(bar, pre)
  if (pre.dataset.prompt) return
  pre.replaceChildren()
  for (const word of source.split(
    /("[^"]*"|'[^'\n]*'|\b(?:const|function|async|await|throw|if|return|import|export|from|try|catch)\b|\b\w+(?=\())/g,
  )) {
    if (word.startsWith('"') || word.startsWith("'")) pre.append(node('span', word, 'string'))
    else if (/^(const|function|async|await|throw|if|return|import|export|from|try|catch)$/.test(word))
      pre.append(node('span', word, 'keyword'))
    else if (/^\w+$/.test(word)) pre.append(node('span', word, 'call'))
    else pre.append(word)
  }
}
