const BASE_URL = 'https://api.github.com'

// O módulo da API devolve dados ou lança um erro. A tela fica em outro arquivo.
export async function fetchGithubUser(userName, signal) {
  const url = BASE_URL + '/users/' + encodeURIComponent(userName)
  let response
  try {
    response = await fetch(url, { signal })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new Error('Falha de conexão. Confira a rede e tente novamente.')
  }

  // O fetch também resolve a promessa quando recebe um erro HTTP.
  if (response.status === 404) {
    throw new Error('Usuário não encontrado. Confira o login.')
  }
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
    throw new Error('Não foi possível ler os dados do perfil. Tente novamente.')
  }
}
