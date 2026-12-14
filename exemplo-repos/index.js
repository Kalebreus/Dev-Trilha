import { fetchGithubUser, fetchGithubRepos } from './githubApi.js'
import { renderProfile, renderRepos } from './profileView.js'

const inputSearch = document.getElementById('input-search')
const btnSearch = document.getElementById('btn-search')
const profileResults = document.querySelector('.profile-results')
const repoResults = document.querySelector('.repo-results')
const repoStatus = document.querySelector('.repo-status')
const repoGrid = document.querySelector('.repo-grid')
let currentSearch

// O formulário aceita Enter e clique. Uma nova busca cancela as duas consultas anteriores.
btnSearch.form.addEventListener('submit', async (event) => {
  event.preventDefault()
  currentSearch?.abort()
  repoResults.hidden = true
  repoGrid.replaceChildren()

  const userName = inputSearch.value.trim()
  if (!/^[a-z0-9_-]+(\[bot\])?$/i.test(userName)) {
    profileResults.textContent = 'Digite apenas o login, sem @, espaços ou URL.'
    inputSearch.focus()
    return
  }

  currentSearch = new AbortController()
  const { signal } = currentSearch
  profileResults.textContent = 'Buscando perfil…'

  try {
    const userData = await fetchGithubUser(userName, signal)
    if (signal.aborted) return
    renderProfile(userData, profileResults)
  } catch (error) {
    if (!signal.aborted) profileResults.textContent = error.message
    return
  }

  // Se apenas esta etapa falhar, o perfil continua na tela.
  repoResults.hidden = false
  repoStatus.textContent = 'Buscando repositórios…'
  try {
    const repos = await fetchGithubRepos(userName, signal)
    if (signal.aborted) return
    renderRepos(repos, repoGrid)
    repoStatus.textContent = repos.length
      ? 'Exibindo ' + repos.length + ' em ordem de atualização, do mais recente ao mais antigo.'
      : ''
  } catch (error) {
    if (!signal.aborted) repoStatus.textContent = error.message
  }
})
