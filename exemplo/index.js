const campo = document.querySelector('#input-search')
const saida = document.querySelector('.profile-results')
let buscaAtual

// O formulário aceita tanto o clique em Buscar quanto a tecla Enter.
campo.form.addEventListener('submit', buscar)

async function buscar(evento) {
  evento.preventDefault() // Evita recarregar a página.
  buscaAtual?.abort() // Cancela a busca anterior, se houver.

  const login = campo.value.trim()
  if (!/^[a-z0-9_-]+(\[bot\])?$/i.test(login)) {
    saida.textContent = 'Digite apenas o login, sem @, espaços ou URL.'
    campo.focus()
    return
  }

  buscaAtual = new AbortController()
  const { signal } = buscaAtual
  saida.textContent = 'Buscando perfil…'

  try {
    const url = 'https://api.github.com/users/' + encodeURIComponent(login)
    const resposta = await fetch(url, { signal })

    // O fetch também recebe respostas HTTP de erro, como 404.
    if (resposta.status === 404) {
      saida.textContent = 'Usuário não encontrado. Confira o login.'
      return
    }
    const restantes = resposta.headers.get('x-ratelimit-remaining')
    if (resposta.status === 429 || (!resposta.ok && restantes === '0')) {
      saida.textContent = 'Limite de consultas atingido. Tente novamente mais tarde.'
      return
    }
    if (!resposta.ok) {
      saida.textContent = 'Erro HTTP ' + resposta.status + '. Tente novamente.'
      return
    }

    // Converte o corpo JSON em um objeto JavaScript.
    const usuario = await resposta.json()
    if (!signal.aborted) mostrarPerfil(usuario)
  } catch (erro) {
    if (!signal.aborted) {
      saida.textContent = 'Não foi possível ler o perfil. Confira a conexão e tente novamente.'
    }
  }
}

function mostrarPerfil(usuario) {
  const foto = document.createElement('img')
  foto.src = usuario.avatar_url
  foto.alt = 'Foto de ' + usuario.login

  // textContent trata o que veio da API como texto, inclusive caracteres como < e >.
  const nome = document.createElement('h2')
  nome.textContent = usuario.name || usuario.login

  const perfil = document.createElement('a')
  perfil.href = 'https://github.com/' + encodeURIComponent(usuario.login)
  perfil.textContent = '@' + usuario.login

  const bio = document.createElement('p')
  bio.textContent = usuario.bio || 'Sem biografia.'

  saida.replaceChildren(foto, nome, perfil, bio)
}
