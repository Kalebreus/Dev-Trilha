const BASE_URL = 'https://api.github.com'

// Uma única função trata os erros comuns às duas consultas.
async function request(path, signal, notFoundMessage) {
  let response
  try {
    response = await fetch(BASE_URL + path, { signal })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new Error('Falha de conexão. Confira a rede e tente novamente.')
  }

  if (response.status === 404) throw new Error(notFoundMessage)
  const remaining = response.headers.get('x-ratelimit-remaining')
  if (response.status === 429 || (response.status === 403 && remaining === '0')) {
    throw new Error('Limite de consultas atingido. Tente novamente mais tarde.')
  }
  if (!response.ok) {
    throw new Error('Erro HTTP ' + response.status + '. Tente novamente.')
  }

  try {
    return await response.json()
  } catch (error) {
    if (signal?.aborted) throw error
    throw new Error('Não foi possível ler a resposta do GitHub.')
  }
}

export async function fetchGithubUser(userName, signal) {
  const path = '/users/' + encodeURIComponent(userName)
  return request(path, signal, 'Usuário não encontrado. Confira o login.')
}

export async function fetchGithubRepos(userName, signal) {
  // Com sort=updated, o GitHub já devolve os mais atualizados primeiro.
  const path = '/users/' + encodeURIComponent(userName) + '/repos?per_page=10&sort=updated'
  const repos = await request(path, signal, 'Lista de repositórios indisponível.')
  if (!Array.isArray(repos)) throw new Error('O GitHub não retornou uma lista.')
  return repos
}
