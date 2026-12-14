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
