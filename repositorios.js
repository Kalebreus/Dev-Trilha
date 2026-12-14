import { iniciarAula, node } from './aula.js'
import { montarDesafio } from './desafio-repos.js'
import { fetchGithubRepos } from './exemplo-repos/githubApi.js'
import { formatCount } from './exemplo-repos/profileView.js'

const $ = (selector) => document.querySelector(selector)
const all = (selector) => [...document.querySelectorAll(selector)]
const samples = [
  ['mapa-estelar', 'Um guia do céu noturno.', 'JavaScript', 84, 12],
  ['pixel-studio', 'Editor de arte em pixels.', 'TypeScript', 35, 7],
  ['meu-portfolio', 'Projetos e estudos.', 'CSS', 18, 3],
  ['notas-de-aula', null, null, 4, 0],
].map(([name, description, language, stargazers_count, forks_count]) => ({
  name,
  description,
  language,
  stargazers_count,
  forks_count,
}))

function icon(name) {
  const el = node('i')
  el.dataset.lucide = name
  el.setAttribute('aria-hidden', 'true')
  return el
}

function card(repo) {
  const item = node('div', undefined, 'mini-repo')
  const heading = node('div', undefined, 'repo-title')
  const linked = /^https:\/\/github\.com\/[\w-]+\/[\w.-]+\/?$/.test(repo.html_url)
  const title = node(linked ? 'a' : 'strong', repo.name)
  if (linked) {
    title.href = repo.html_url
    title.target = '_blank'
    title.rel = 'noopener noreferrer'
  }
  heading.append(icon('book-marked'), title)
  const meta = node('div', undefined, 'counts')
  const lang = node('span', repo.language || 'Sem linguagem', 'lang')
  lang.dataset.lang = repo.language || 'none'
  meta.append(lang)
  for (const [symbol, label, value] of [
    ['star', 'Estrelas', repo.stargazers_count],
    ['git-fork', 'Forks', repo.forks_count],
  ]) {
    const stat = node('span')
    stat.title = label
    stat.append(icon(symbol), node('span', label + ' ', 'sr-only'), formatCount(value))
    meta.append(stat)
  }
  item.append(heading, node('p', repo.description || 'Sem descrição.'), meta)
  return item
}

// A prévia, o mapa e a grade usam os mesmos dados, sem repetir a consulta.
let data = samples
let login = 'lua-dev'
let view = 'cards'
let controller
let status = ''
let pending = false
const result = $('#repo-results')
function enableScrollKeys(element) {
  element.tabIndex = element.scrollHeight > element.clientHeight ? 0 : -1
}
function subset(repo) {
  const { name, description, language, stargazers_count, forks_count } = repo
  return { name, description, language, stargazers_count, forks_count }
}
function renderResult() {
  $('#path').textContent = '/users/' + (login || '{username}') + '/repos?per_page=10&sort=updated'
  $('#restore').hidden = data === samples
  $('#result-label').textContent =
    status ||
    (data === samples ? 'Exemplo local' : 'GitHub') +
      ' · ' +
      data.length +
      ' ' +
      (data.length === 1 ? 'projeto' : 'projetos')
  all('[data-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === view)))
  result.classList.toggle('demo-grid', view === 'cards' && data.length > 0)
  result.setAttribute('aria-busy', String(pending))
  result.replaceChildren()
  if (status) {
    $('#result-label').textContent = pending ? 'Consultando o GitHub…' : 'Busca interrompida'
    result.append(node('p', status, 'response-message'))
  } else if (view === 'json') {
    const pre = node('pre', JSON.stringify(data.map(subset), null, 2))
    result.append(node('small', 'Campos usados nos cartões'), pre)
  } else if (!data.length) {
    result.append(node('p', 'Nenhum repositório público para esta conta.', 'response-message'))
  } else {
    result.replaceChildren(...data.map(card))
    lucide.createIcons()
  }
  result.scrollTop = 0
  enableScrollKeys(result)
}
function renderOne() {
  const i = Number($('#repo-select').value)
  const repo = (data.length ? data : samples)[i]
  $('#input-index').textContent = 'repos[' + i + ']'
  $('#output-index').textContent = 'cards[' + i + ']'
  $('#one-json').textContent = JSON.stringify(subset(repo), null, 2)
  $('#one-card').replaceChildren(card(repo))
  lucide.createIcons()
}
function renderAll() {
  renderResult()
  const items = data.length ? data : samples
  for (const label of all('.subset')) {
    label.textContent = items === samples ? 'Exemplo local' : '@' + login + ' · GitHub'
  }
  all('[data-example]').forEach((b) => (b.hidden = items === samples))
  $('#repo-select').replaceChildren(
    ...items.map((repo, i) => {
      const option = node('option', i + ' · ' + repo.name)
      option.value = i
      return option
    }),
  )
  renderOne()
  $('#live-grid').replaceChildren(...items.map(card))
  lucide.createIcons()
  measure()
}
function useSamples() {
  controller?.abort()
  login = 'lua-dev'
  data = samples
  pending = false
  status = ''
  $('#input-search').value = ''
  renderAll()
}
all('#restore,[data-example]').forEach((b) => (b.onclick = useSamples))
all('[data-view]').forEach(
  (btn) =>
    (btn.onclick = () => {
      view = btn.dataset.view
      renderResult()
    }),
)
$('#repo-select').onchange = renderOne

$('#search').onsubmit = async (event) => {
  event.preventDefault()
  controller?.abort()
  const input = $('#input-search')
  login = input.value.trim()
  data = []
  if (!/^[\w-]{1,39}$/i.test(login)) {
    login = ''
    status = 'Digite apenas o login, sem @, espaços ou endereço. Tente octocat.'
    pending = false
    renderAll()
    input.focus()
    return
  }
  controller = new AbortController()
  const { signal } = controller
  pending = true
  status = 'Buscando projetos de @' + login + '…'
  renderAll()
  try {
    const repos = await fetchGithubRepos(login, signal)
    if (signal.aborted) return
    data = repos
    status = ''
  } catch (error) {
    if (signal.aborted) return
    status = error.message
  }
  pending = false
  renderAll()
}

// O simulador deixa o tempo de cada fase visível sem fazer chamadas de rede.
let mode = 'success'
let run = 0
const timeline = all('.timeline li')
const lines = timeline.map((li) => li.querySelector('code').textContent)
function resetSimulation() {
  run++
  $('#run').disabled = false
  $('#trace-message').textContent = 'Pronto para executar.'
  timeline.forEach((li, i) => {
    li.removeAttribute('data-state')
    li.querySelector('code').textContent = lines[i]
  })
}
all('[data-mode]').forEach(
  (btn) =>
    (btn.onclick = () => {
      mode = btn.dataset.mode
      all('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)))
      resetSimulation()
    }),
)
$('#run').onclick = async () => {
  resetSimulation()
  const session = run
  $('#run').disabled = true
  const error = mode === 'error'
  const empty = mode === 'empty'
  const events = [
    ['GET /users/lua-dev/repos', 'Aguardando resposta…'],
    [
      error ? '404 · response.ok = false' : '200 · response.ok = true',
      error ? 'A função lança um erro.' : 'Resposta recebida. A lista ainda precisa ser lida.',
    ],
    [
      error ? 'Etapa ignorada' : empty ? '[]' : 'Array(4)',
      error
        ? 'O throw desviou a execução para o catch.'
        : empty
          ? 'A consulta funcionou. O array está vazio.'
          : 'O JSON foi convertido em um array com quatro objetos.',
    ],
    [
      error ? 'catch (error)' : empty ? 'container.textContent' : 'renderRepos(repos, container)',
      error
        ? 'Erro 404. Mostre uma mensagem de erro e preserve o perfil.'
        : empty
          ? 'Mostre “Nenhum projeto público”.'
          : 'Quatro cartões substituem a lista anterior.',
    ],
  ]
  for (const [i, [line, message]] of events.entries()) {
    const li = timeline[i]
    li.dataset.state = 'active'
    $('#trace-message').textContent = message
    await new Promise((resolve) => setTimeout(resolve, 570))
    if (session !== run) return
    li.querySelector('code').textContent = line
    li.dataset.state = error && i === 2 ? 'skipped' : error && i === 1 ? 'failed' : 'done'
  }
  $('#run').disabled = false
}

const grid = $('#live-grid')
function measure() {
  if (!grid.offsetWidth) return
  enableScrollKeys(grid)
  const total = getComputedStyle(grid)
    .gridTemplateColumns.split(' ')
    .filter((w) => parseFloat(w) > 0).length
  $('#columns').textContent = grid.clientWidth + ' px · ' + total + (total === 1 ? ' coluna' : ' colunas')
}
function resize() {
  const min = $('#size').value + 'px'
  grid.style.setProperty('--min-card', min)
  $('#size-value').textContent = min
  $('#live-css').textContent = 'repeat(auto-fit, minmax(min(100%, ' + min + '), 1fr))'
  measure()
}
$('#size').oninput = resize
$('#reset-size').onclick = () => {
  $('#size').value = 180
  resize()
}
new ResizeObserver(measure).observe(grid)
new ResizeObserver(() => enableScrollKeys(result)).observe(result)
resize()
useSamples()
iniciarAula({
  montarDesafio,
  onStep(id) {
    all('.sandbox').forEach((el) => (el.hidden = el.id !== id + '-preview'))
    if (id !== 'await' && $('#run').disabled) resetSimulation()
    if (id === 'grid') measure()
  },
})
