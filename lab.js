import { formatCount } from './exemplo-modular/profileView.js'
import { obter } from './api.js'
const area = document.querySelector('.profile-results')
const campo = document.querySelector('#input-search')
let controle
function add(parent, tag, text) {
  const el = document.createElement(tag)
  el.textContent = text
  parent.append(el)
  return el
}
function link(parent, url, text) {
  const a = add(parent, 'a', text)
  a.href = url
  return a
}
async function buscar(modo) {
  controle?.abort()
  controle = new AbortController()
  const { signal } = controle
  const order = document.querySelector('#order').value
  const login = campo.value.trim()
  const demo = modo !== undefined
  if (!demo && (!login || !/^([a-z0-9-]{1,39})(\[bot\])?$/i.test(login))) {
    area.textContent = 'Digite um login válido, sem @ nem espaços.'
    return
  }
  area.textContent = 'Buscando perfil…'
  const path = '/users/' + encodeURIComponent(login)
  try {
    if (demo) {
      await new Promise((r) => setTimeout(r, 450))
      if (modo === '2') throw Error('Usuário não encontrado. Confira o login.')
      if (modo === '3') throw new TypeError()
    }
    const u = demo
      ? {
          login: 'lua-dev',
          name: 'Lua Silva',
          bio: 'Estudando JavaScript • Perfil fictício',
          followers: 42,
          following: 18,
          avatar_url: 'sky.png',
        }
      : await obter(path, signal)
    if (signal.aborted) return
    area.replaceChildren()
    const img = add(area, 'img', '')
    img.src = u.avatar_url
    img.alt = 'Avatar de ' + u.login
    img.width = 80
    img.height = 80
    img.style.objectFit = 'cover'
    add(area, 'h2', u.name || u.login)
    if (!demo) link(area, u.html_url, '@' + u.login)
    add(area, 'p', u.bio || 'Sem biografia')
    add(
      area,
      'strong',
      'Seguidores: ' + formatCount(u.followers) + ' · Seguindo: ' + formatCount(u.following),
    )
    const status = add(area, 'p', 'Buscando repositórios…')
    try {
      const repos = demo
        ? modo === '1'
          ? []
          : ['mapa-estelar', 'meu-portfolio'].map((name, i) => ({
              name,
              language: i ? 'CSS' : 'JavaScript',
              stargazers_count: 12 - i,
              forks_count: 3 - i,
              subscribers_count: i + 1,
            }))
        : await obter(path + '/repos?type=owner&sort=' + order + '&direction=desc&per_page=10', signal)
      if (signal.aborted) return
      if (demo && order === 'updated') repos.reverse()
      status.textContent = repos.length
        ? 'Repositórios por data de ' +
          (order === 'created' ? 'criação' : 'atualização') +
          ' (' +
          repos.length +
          ')'
        : 'Nenhum repositório público.'
      const jobs = repos.map((r) => {
        const card = add(area, 'section', '')
        if (demo) add(card, 'strong', r.name)
        else link(card, r.html_url, r.name)
        add(
          card,
          'div',
          (r.language || 'Sem linguagem') +
            ' · ' +
            r.stargazers_count +
            ' estrelas · ' +
            r.forks_count +
            ' forks',
        )
        const w = add(card, 'span', 'Carregando observadores…')
        return async () => {
          try {
            const info = demo ? r : await obter('/repos/' + r.full_name, signal)
            w.textContent = 'Observadores · ' + (info.subscribers_count ?? 'indisponíveis')
          } catch {
            w.textContent = 'Observadores indisponíveis'
          }
        }
      })
      for (let i = 0; i < jobs.length && !signal.aborted; i += 3)
        await Promise.allSettled(jobs.slice(i, i + 3).map((fn) => fn()))
    } catch {
      if (!signal.aborted)
        status.textContent = 'Não foi possível obter os repositórios. Verifique a conexão ou a cota da API.'
    }
  } catch (e) {
    if (!signal.aborted)
      area.textContent =
        e instanceof TypeError ? 'Falha de conexão. Verifique a rede e tente novamente.' : e.message
  }
}
campo.form.onsubmit = (e) => {
  e.preventDefault()
  buscar()
}
document.querySelectorAll('[data-case]').forEach((b) => (b.onclick = () => buscar(b.dataset.case)))
