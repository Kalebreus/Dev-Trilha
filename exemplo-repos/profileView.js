const numberFormat = new Intl.NumberFormat('pt-BR')

export function formatCount(value) {
  // Zero é uma contagem válida. Um dado ausente ou inválido vira um travessão.
  if (!Number.isSafeInteger(value) || value < 0) return '—'
  return numberFormat.format(value)
}

function createCounter(className, label, value) {
  const counter = document.createElement('div')
  counter.className = className
  const title = document.createElement('dt')
  title.textContent = label
  const description = document.createElement('dd')
  const count = document.createElement('span')
  count.textContent = formatCount(value)
  if (count.textContent === '—') {
    count.title = 'Dado indisponível'
    count.setAttribute('role', 'img')
    count.setAttribute('aria-label', 'Dado indisponível')
  }
  description.append(count)
  counter.append(title, description)
  return counter
}

export function renderProfile(userData, container) {
  const card = document.createElement('div')
  card.className = 'profile-card'

  const avatar = document.createElement('img')
  avatar.className = 'profile-avatar'
  avatar.src = userData.avatar_url
  avatar.alt = 'Avatar de ' + userData.login

  // textContent apresenta nome e biografia como texto, mesmo se contiverem HTML.
  const info = document.createElement('div')
  info.className = 'profile-info'
  const name = document.createElement('h2')
  name.textContent = userData.name || userData.login
  const link = document.createElement('a')
  link.href = 'https://github.com/' + encodeURIComponent(userData.login)
  link.textContent = '@' + userData.login
  const bio = document.createElement('p')
  bio.textContent = userData.bio || 'Sem biografia.'
  info.append(name, link, bio)
  card.append(avatar, info)

  const counters = document.createElement('dl')
  counters.className = 'profile-counters'
  counters.append(
    createCounter('followers', 'Seguidores', userData.followers),
    createCounter('following', 'Seguindo', userData.following)
  )
  container.replaceChildren(card, counters)
}

const dateFormat = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium' })

export function createRepoCard(repo) {
  const card = document.createElement('article')
  card.className = 'repo-card'

  // Só transforme o nome em link quando a URL apontar para um projeto do GitHub.
  const title = document.createElement('h3')
  if (/^https:\/\/github\.com\/[\w-]+\/[\w.-]+\/?$/.test(repo.html_url)) {
    const link = document.createElement('a')
    link.href = repo.html_url
    link.textContent = repo.name
    title.append(link)
  } else {
    title.textContent = repo.name
  }

  const description = document.createElement('p')
  description.textContent = repo.description || 'Sem descrição.'

  const meta = document.createElement('div')
  meta.className = 'repo-meta'
  const language = document.createElement('span')
  language.textContent = repo.language || 'Sem linguagem'
  const stars = document.createElement('span')
  stars.textContent = 'Estrelas · ' + formatCount(repo.stargazers_count)
  const forks = document.createElement('span')
  forks.textContent = 'Forks · ' + formatCount(repo.forks_count)
  meta.append(language, stars, forks)

  const updated = document.createElement('time')
  const date = new Date(repo.updated_at)
  if (repo.updated_at && !Number.isNaN(date.getTime())) {
    updated.dateTime = date.toISOString()
    updated.textContent = 'Atualizado em ' + dateFormat.format(date)
  } else {
    updated.textContent = 'Data de atualização indisponível'
  }

  card.append(title, description, meta, updated)
  return card
}

export function renderRepos(repos, container) {
  if (repos.length === 0) {
    const empty = document.createElement('p')
    empty.setAttribute('role', 'status')
    empty.textContent = 'Este perfil não tem repositórios públicos.'
    container.replaceChildren(empty)
    return
  }

  // map cria um cartão para cada objeto. O spread passa os cartões um a um.
  const cards = repos.map(createRepoCard)
  container.replaceChildren(...cards)
}
