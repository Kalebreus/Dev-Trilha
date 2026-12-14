import { iniciarAula, node, prepararCodigo } from './aula.js'
import { criarPrevia } from './previa.js'
import { montarDesafio } from './desafio-modulos.js'
import { formatCount } from './exemplo-modular/profileView.js'

const $ = (selector) => document.querySelector(selector)
const all = (selector) => [...document.querySelectorAll(selector)]
const counts = {
  full: { followers: 1248, following: 36 },
  zero: { followers: 1248, following: 0 },
  absent: { followers: 1248, following: null },
}

function addDetails(card, profile) {
  const totals = node('dl', undefined, 'profile-counters')
  for (const [key, title] of [
    ['followers', 'Seguidores'],
    ['following', 'Seguindo'],
  ]) {
    const item = node('div', undefined, key)
    const label = node('dt', title)
    const value = node('dd', formatCount(profile[key]))
    if (value.textContent === '—') {
      value.title = 'Dado indisponível'
      value.append(node('span', 'Dado indisponível', 'sr-only'))
    }
    item.append(label, value)
    totals.append(item)
  }
  card.append(totals)
}

const { selectView } = criarPrevia({
  extraFields: ['followers', 'following'],
  exampleFields: (id) => counts[id],
  addDetails,
})

// Os arquivos exibidos são os mesmos que compõem o projeto para download.
const descriptions = {
  'githubApi.js': 'Consulta a API, interpreta a resposta e distingue os erros HTTP.',
  'profileView.js': 'Monta o perfil e os dois contadores. Procure a função createCounter.',
  'index.js': 'Recebe o envio do formulário e liga a consulta à visualização.',
  'styles.css': 'Define a apresentação. Procure .following dd para mudar a cor do total.',
}
const cache = new Map()
let selected
async function showFile(file) {
  selected = file
  const url = 'exemplo-modular/' + file
  $('#file-link').href = url
  $('#file-desc').textContent = descriptions[file]
  all('[data-source]').forEach((button) =>
    button.setAttribute('aria-pressed', String(button.dataset.source === file)),
  )
  const target = $('#source-box')
  target.textContent = 'Lendo arquivo…'
  try {
    if (!cache.has(file)) {
      const response = await fetch(url)
      if (!response.ok) throw Error()
      cache.set(file, await response.text())
    }
    if (file !== selected) return
    const pre = node('pre', cache.get(file))
    pre.tabIndex = 0
    pre.dataset.file = file
    pre.setAttribute('aria-label', 'Código de ' + file)
    target.replaceChildren(pre)
    prepararCodigo(pre)
    lucide.createIcons()
  } catch {
    if (file === selected)
      target.textContent = 'Não foi possível abrir a prévia. Use o link abaixo para baixar o arquivo.'
  }
}
all('[data-source]').forEach((button) => (button.onclick = () => showFile(button.dataset.source)))

const entries = [
  [
    'index.js',
    'Receber o login',
    'userName = "lua-dev"',
    'O evento submit evita que a página recarregue. O script valida o login e mostra “Buscando perfil…”.',
  ],
  [
    'githubApi.js',
    'Consultar a API',
    'GET /users/lua-dev',
    'fetchGithubUser envia uma única requisição para obter o perfil, incluindo os dois totais.',
  ],
]
const routes = {
  200: [
    ...entries,
    [
      'githubApi.js',
      'Devolver os dados',
      '{ followers: 1248, following: 36, … }',
      'A API respondeu com 200. O módulo lê o JSON e devolve o objeto para index.js. Aqui aparecem apenas os contadores.',
    ],
    [
      'profileView.js',
      'Renderizar o perfil',
      'Seguidores 1.248 · Seguindo 36',
      'index.js chama renderProfile com os dados e o destino. O módulo da interface substitui o resultado anterior.',
    ],
  ],
  404: [
    ...entries,
    [
      'githubApi.js',
      'Lançar um erro',
      'response.status === 404',
      'Nesta simulação, o GitHub não encontrou a conta. A função lança um erro e interrompe o caminho de sucesso.',
    ],
    [
      'index.js',
      'Exibir a mensagem',
      'Usuário não encontrado. Confira o login.',
      'O catch atualiza a tela. A execução não chega a renderProfile e os números do perfil anterior não aparecem.',
    ],
  ],
}
function showRoute(code) {
  const steps = routes[code]
  all('[data-http]').forEach((el) => el.setAttribute('aria-pressed', String(el.dataset.http === code)))
  const buttons = steps.map(([file, title, value, explanation], i) => {
    const btn = node('button')
    btn.append(node('span', String(i + 1)), node('strong', title), node('code', file))
    btn.onclick = () => {
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)))
      $('#where').textContent = 'Passo ' + (i + 1) + ' de 4 · ' + file
      $('#value').textContent = value
      $('#meaning').textContent = explanation
    }
    return btn
  })
  $('#path').replaceChildren(...buttons)
  buttons[3].click()
}
all('[data-http]').forEach((btn) => (btn.onclick = () => showRoute(btn.dataset.http)))
showRoute('200')

iniciarAula({
  montarDesafio,
  onStep(id) {
    $('#preview').hidden = !['dados', 'cartao'].includes(id)
    $('#trace').hidden = id !== 'fluxo'
    $('#explorer').hidden = id !== 'modulos'
    if (id === 'modulos' && !selected) showFile('githubApi.js')
    if (id === 'cartao') selectView('profile')
  },
})
