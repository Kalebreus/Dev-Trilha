import { montarDesafio } from './desafio.js'

const $ = (selector) => document.querySelector(selector)
const all = (selector) => [...document.querySelectorAll(selector)]
const { get, save } = storage
const steps = all('[data-step]')
const key = 'busca:step'
const output = $('.profile-results')
const field = $('#input-search')
let index = 0
let view = 'profile'
let currentRequest
let result

function node(tag, text, cls) {
  const el = document.createElement(tag)
  if (text !== undefined) el.textContent = text
  if (cls) el.className = cls
  return el
}

// Apenas os quatro campos usados na aula entram na prévia.
function render() {
  const { profile, message, status, login, demo } = result
  $('#route').textContent = login ? 'GET /users/' + login : 'GET /users/{username}'
  $('#status').textContent = status
  $('#status').classList.toggle('error', !!message && !result.loading)
  output.replaceChildren()
  output.setAttribute('aria-busy', String(!!result.loading))
  if (result.loading) {
    output.append(node('p', message, 'waiting'))
    return
  }
  const source = node('div', demo ? 'Simulação' : 'GitHub API', 'source')
  if (message) {
    if (view === 'json' && status === '404 Not Found') {
      output.append(node('pre', JSON.stringify({ message: 'Not Found', status: '404' }, null, 2)))
    } else {
      output.append(node('p', message, 'message'))
    }
    if (status) output.prepend(source)
    return
  }
  if (view === 'json') {
    output.append(source, node('pre', JSON.stringify(profile, null, 2)))
    return
  }
  const card = node('div', undefined, 'profile')
  const line = node('div', undefined, 'identity')
  const avatar = node('img')
  avatar.alt = 'Foto de ' + profile.login
  avatar.addEventListener(
    'error',
    () => avatar.replaceWith(node('span', profile.login.charAt(0).toUpperCase(), 'initial')),
    { once: true },
  )
  avatar.src = profile.avatar_url
  const name = node('div')
  const handle = node(demo ? 'span' : 'a', '@' + profile.login)
  if (!demo) {
    handle.href = 'https://github.com/' + encodeURIComponent(profile.login)
    handle.target = '_blank'
    handle.rel = 'noopener noreferrer'
  }
  name.append(node('strong', profile.name || profile.login), handle)
  line.append(avatar, name)
  card.append(source, line, node('p', profile.bio || 'Sem biografia.'))
  output.append(card)
}

function selectView(mode) {
  view = mode
  all('[data-view]').forEach((button) =>
    button.setAttribute('aria-pressed', String(button.dataset.view === mode)),
  )
  render()
}
all('[data-view]').forEach((b) => (b.onclick = () => selectView(b.dataset.view)))

function markDemo(id) {
  all('[data-case]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.case === id)))
}
function simulate(id) {
  currentRequest?.abort()
  field.value = ''
  markDemo(id)
  const login = id === 'missing' ? 'conta-inexistente' : 'lua-dev'
  result =
    id === 'missing'
      ? {
          login,
          demo: true,
          status: '404 Not Found',
          message: 'Usuário não encontrado. Confira o login ou tente outra conta.',
        }
      : {
          login,
          demo: true,
          status: '200 OK',
          profile: {
            login,
            name: 'Lua Silva',
            avatar_url: 'assets/lua.svg',
            bio: id === 'empty' ? null : 'Aprendendo JavaScript e construindo pequenos projetos com APIs.',
          },
        }
  render()
}
all('[data-case]').forEach((b) => (b.onclick = () => simulate(b.dataset.case)))
simulate('full')

$('#search').addEventListener('submit', async (e) => {
  e.preventDefault()
  currentRequest?.abort()
  markDemo(null)
  const login = field.value.trim()
  if (!/^[a-z0-9_-]+(\[bot\])?$/i.test(login)) {
    result = { status: '', message: 'Digite um login, sem @, espaços ou URL. Experimente octocat.' }
    render()
    field.focus()
    return
  }
  currentRequest = new AbortController()
  const { signal } = currentRequest
  result = { login, status: '…', loading: true, message: 'Buscando perfil no GitHub…' }
  render()
  try {
    const response = await fetch('https://api.github.com/users/' + encodeURIComponent(login), { signal })
    if (signal.aborted) return
    if (!response.ok) {
      let message = 'Não foi possível consultar o GitHub. Tente novamente mais tarde.'
      if (response.status === 404) message = 'Usuário não encontrado. Confira o login ou tente outra conta.'
      else if (response.status === 429 || response.headers.get('x-ratelimit-remaining') === '0')
        message = 'Limite de consultas atingido. Use as simulações e tente novamente mais tarde.'
      result = {
        login,
        status: response.status === 404 ? '404 Not Found' : 'HTTP ' + response.status,
        message,
      }
    } else {
      const { login: handle, name, avatar_url, bio } = await response.json()
      if (signal.aborted) return
      result = { login, status: '200 OK', profile: { login: handle, name, avatar_url, bio } }
    }
  } catch {
    if (signal.aborted) return
    result = { login, status: 'Sem resposta', message: 'Confira a conexão ou use uma das simulações abaixo.' }
  }
  render()
})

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
  $('#next').querySelector('span').textContent = i === 3 ? 'Ir ao desafio' : 'Próxima etapa'
  $('#counter').textContent = 'Etapa ' + (i + 1) + ' de ' + steps.length
  if (i === 2 || i === 3 || !focus) selectView(i === 2 ? 'json' : 'profile')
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
$('#passed').hidden = get('busca:passed') !== 'yes'
montarDesafio($('#exercise'), () => {
  save('busca:passed', 'yes')
  $('#passed').hidden = false
})
window.addEventListener('hashchange', restore)
restore()

// Realce dos exemplos fixos da aula. O texto copiado é sempre o código puro.
for (const pre of all('.lesson-content pre')) {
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
  bar.innerHTML = '<span><b>JS</b>index.js</span>'
  bar.append(copy)
  pre.before(wrap)
  wrap.append(bar, pre)
  pre.replaceChildren()
  for (const word of source.split(
    /("[^"]*"|\b(?:const|function|async|await|throw|if|return)\b|\b\w+(?=\())/g,
  )) {
    if (word.startsWith('"')) pre.append(node('span', word, 'string'))
    else if (/^(const|function|async|await|throw|if|return)$/.test(word))
      pre.append(node('span', word, 'keyword'))
    else if (/^\w+$/.test(word)) pre.append(node('span', word, 'call'))
    else pre.append(word)
  }
}
lucide.createIcons()

const note = $('#note')
note.value = get('busca:note') || ''
function feedback(ok) {
  $('#saved').textContent = ok ? 'Salvo neste navegador' : 'Não foi possível salvar neste navegador'
}
note.oninput = () => feedback(save('busca:note', note.value))
function showRating(score) {
  all('[data-star]').forEach((btn) => {
    btn.classList.toggle('filled', Number(btn.dataset.star) <= score)
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.star) === score))
  })
}
showRating(Number(get('busca:rating')))
all('[data-star]').forEach(
  (btn) =>
    (btn.onclick = () => {
      const rating = btn.getAttribute('aria-pressed') === 'true' ? 0 : Number(btn.dataset.star)
      feedback(save('busca:rating', rating))
      showRating(rating)
    }),
)
