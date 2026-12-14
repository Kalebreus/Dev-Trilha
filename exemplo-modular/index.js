import { fetchGithubUser } from './githubApi.js'
import { renderProfile } from './profileView.js'

const inputSearch = document.getElementById('input-search')
const btnSearch = document.getElementById('btn-search')
const profileResults = document.querySelector('.profile-results')
let currentSearch

// O submit funciona tanto com o botão quanto com a tecla Enter.
btnSearch.form.addEventListener('submit', async (event) => {
  event.preventDefault()
  currentSearch?.abort()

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
    if (!signal.aborted) renderProfile(userData, profileResults)
  } catch (error) {
    // Uma busca cancelada não deve apagar o resultado da próxima.
    if (!signal.aborted) profileResults.textContent = error.message
  }
})
