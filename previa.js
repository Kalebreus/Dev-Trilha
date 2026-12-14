import { node } from './aula.js'
const $ = (selector) => document.querySelector(selector)
const all = (selector) => [...document.querySelectorAll(selector)]

export function criarPrevia({ extraFields = [], exampleFields, addDetails } = {}) {
  const fields = ['login', 'name', 'avatar_url', 'bio', ...extraFields]
  const output = $('.profile-results')
  const field = $('#input-search')
  let view = 'profile'
  let currentRequest
  let result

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
    addDetails?.(card, profile)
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
              ...exampleFields?.(id),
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
        const user = await response.json()
        if (signal.aborted) return
        result = {
          login,
          status: '200 OK',
          profile: Object.fromEntries(fields.map((key) => [key, user[key]])),
        }
      }
    } catch {
      if (signal.aborted) return
      result = {
        login,
        status: 'Sem resposta',
        message: 'Confira a conexão ou use uma das simulações abaixo.',
      }
    }
    render()
  })

  return { selectView }
}
