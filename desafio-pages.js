// Incidentes independentes. Os endereços servem apenas para calcular URLs no navegador.
const site = 'https://bia-dev.github.io/perfil/'
const casos = [
  {
    titulo: 'Página inicial',
    pistas: [
      ['Método do Pages', 'Deploy from a branch'],
      ['Arquivos em main', 'docs/index.html\ndocs/styles.css'],
      ['Arquivos em preview', 'index.html (protótipo)'],
      ['Página da versão final', '200  /perfil/docs/'],
    ],
    pergunta: 'Como abrir a versão final em /perfil/ sem mover os arquivos?',
    campos: `
      <div class="dp-origem">
        <label>Branch
          <select name="branch" required>
            <option value="">Escolha</option>
            <option>preview</option>
            <option>main</option>
          </select>
        </label>
        <label>Pasta
          <select name="pasta" required>
            <option value="">Escolha</option>
            <option value="/">/ (root)</option>
            <option value="/docs">/docs</option>
          </select>
        </label>
      </div>`,
    erro({ branch, pasta }) {
      if (!branch || !pasta) return 'Escolha uma branch e uma pasta de origem.'
      if (branch !== 'main') return 'A branch preview guarda o protótipo. Localize a versão final.'
      if (pasta !== '/docs')
        return 'Na raiz de main, docs ainda faz parte do caminho público. Escolha a pasta que contém o index.html da versão final.'
    },
    explicacao:
      'O conteúdo de docs passa a ocupar a raiz do site. Depois do deploy, /perfil/ serve o arquivo docs/index.html de main.',
  },
  {
    titulo: 'CSS ausente',
    pistas: [
      ['Documento aberto', site],
      ['Folha de estilos publicada', '200  /perfil/styles.css'],
      ['Requisição no navegador', '404  /styles.css'],
    ],
    pergunta: 'Qual valor relativo de href carrega o CSS a partir de index.html?',
    atributo: 'href',
    base: site,
    destino: '/perfil/styles.css',
    explicacao:
      'O navegador resolve ./styles.css em relação à pasta do documento. A barra inicial de /styles.css levava a busca à raiz do domínio.',
  },
  {
    titulo: 'Módulo ausente',
    pistas: [
      ['Módulo que faz o import', '200  /perfil/js/index.js'],
      ['Arquivo publicado', '200  /perfil/js/api/githubApi.js'],
      ['Requisição no navegador', '404  /perfil/js/api/githubapi.js'],
    ],
    pergunta: 'Qual caminho relativo deve aparecer depois de from no módulo index.js?',
    atributo: 'from',
    base: site + 'js/index.js',
    destino: '/perfil/js/api/githubApi.js',
    explicacao:
      'O import parte do arquivo js/index.js. Em ./api/githubApi.js, a letra A maiúscula coincide com o nome publicado.',
  },
  {
    titulo: 'Falha na busca',
    pistas: [
      ['Página e scripts', '200  /perfil/\n200  /perfil/js/index.js'],
      ['Busca de perfil', '403  api.github.com/users/octocat'],
      ['Cabeçalhos da API', 'x-ratelimit-remaining: 0\nx-ratelimit-reset: 1800000000'],
    ],
    pergunta: 'Como a interface deve reagir à falha desta busca?',
    opcoes: [
      ['ausente', 'Exibir “Usuário não encontrado” e pedir outro login.'],
      ['cota', 'Mostrar quando a cota será renovada e aguardar antes de tentar de novo.'],
      ['rede', 'Repetir a busca a cada dez segundos até receber uma resposta 200.'],
    ],
    erro({ acao }) {
      if (!acao) return 'Escolha uma ação para a busca.'
      if (acao === 'ausente')
        return 'Um perfil ausente costuma devolver 404. Observe a origem do 403 e o valor de x-ratelimit-remaining.'
      if (acao === 'rede')
        return 'A API respondeu e informou que o saldo é zero. Repetir antes da renovação pode prolongar o bloqueio.'
    },
    explicacao:
      'O Pages entregou o site. O saldo da API chegou a zero. O cabeçalho x-ratelimit-reset indica o instante da renovação em segundos desde 1970. Multiplique por 1.000 para obter os milissegundos que o construtor Date recebe.',
  },
  {
    titulo: 'Reversão',
    comandos: true,
    pistas: [
      [
        'Histórico de main · git log --oneline',
        '832ca7e Revisar o README\n6bf38da Alterar o link do CSS\n15a45be Publicar a primeira versão',
      ],
      ['Teste no commit 15a45be', '200  /perfil/styles.css'],
      ['Teste a partir de 6bf38da', '404  /styles.css'],
    ],
    pergunta: 'Qual comando desfaz só a mudança que quebrou o estilo e mantém o histórico compartilhado?',
    opcoes: [
      ['head', 'git revert HEAD'],
      ['intervalo', 'git revert 15a45be..HEAD'],
      ['css', 'git revert 6bf38da'],
    ],
    erro({ acao }) {
      if (!acao) return 'Escolha um comando para desfazer a alteração.'
      if (acao === 'head')
        return 'HEAD aponta para a revisão do README. Procure o primeiro commit cujo teste do CSS falhou.'
      if (acao === 'intervalo')
        return 'Esse intervalo inclui a revisão do README. Isole o commit que alterou o link.'
    },
    explicacao:
      'O revert registra uma nova mudança que desfaz o commit escolhido. Confira o diff, teste a página e envie o novo commit. Verifique no site publicado se o CSS voltou a responder com 200.',
  },
]

function montarCampos(caso) {
  if (caso.campos) return caso.campos
  if (caso.atributo)
    return `<label>${caso.atributo} · somente o caminho, sem aspas
      <input name="caminho" type="text" maxlength="180" autocapitalize="off" spellcheck="false" required>
    </label>
    <div class="dp-url">Destino calculado<code></code></div>`
  return caso.opcoes
    .map(
      ([valor, texto]) =>
        `<label class="dp-opcao">
      <input type="radio" name="acao" value="${valor}" required>
      ${caso.comandos ? '<code>' + texto + '</code>' : texto}
    </label>`,
    )
    .join('')
}

function destino(caso, caminho) {
  if (!caminho.trim()) return
  try {
    return new URL(caminho.trim(), caso.base)
  } catch {
    return
  }
}

function erroDeCaminho(caso, valor) {
  const caminho = valor.trim()
  const url = destino(caso, caminho)
  if (!url) return 'Digite um caminho válido, sem aspas.'
  if (caminho.startsWith('/') || caminho.includes('\\') || /^[a-z][a-z0-9+.-]*:/i.test(caminho))
    return 'Use um caminho relativo à pasta atual. Comece com ./ para manter o endereço independente do nome do projeto.'
  if (caso.atributo === 'from' && !/^\.\.?\//.test(caminho))
    return 'Sem mapa de importação, um módulo local precisa de um prefixo relativo como ./ para o navegador resolver o import.'
  if (url.pathname === caso.destino) return
  if (url.pathname.toLowerCase() === caso.destino.toLowerCase())
    return 'Compare as letras maiúsculas e minúsculas. No Pages, cada caractere do nome do arquivo importa.'
  return caso.atributo === 'from'
    ? 'Compare o destino com o arquivo publicado. O módulo que importa já está em js/.'
    : 'Compare o destino com a folha publicada. O documento já está na pasta /perfil/.'
}

export function montarDesafio(container, aoPassar) {
  const form = document.createElement('form')
  form.className = 'desafio-pages'
  form.noValidate = true
  form.autocomplete = 'off'
  form.innerHTML = `
    <div class="dp-cabecalho">
      <select aria-label="Escolher caso" class="dp-caso"></select>
      <div class="dp-progresso">
        <span></span>
        <progress aria-label="Casos resolvidos" max="${casos.length}" value="0"></progress>
      </div>
    </div>
    <div class="dp-paineis">
      <div class="dp-registro">
        <strong>Registro simulado</strong>
        <dl></dl>
      </div>
      <div>
        <fieldset></fieldset>
        <div class="dp-resultado" role="status" aria-atomic="true"></div>
        <div class="dp-acoes">
          <button class="btn" type="submit"></button>
          <button class="secondary" type="reset">Reiniciar</button>
        </div>
      </div>
    </div>`
  container.replaceChildren(form)

  const seletor = form.querySelector('.dp-caso')
  const campos = form.querySelector('fieldset')
  const registro = form.querySelector('dl')
  const resultado = form.querySelector('.dp-resultado')
  const testar = form.querySelector('[type=submit]')
  const progresso = form.querySelector('progress')
  const respostas = new Map()
  const rascunhos = new Map()
  let indice = 0

  function atualizar() {
    const total = respostas.size
    progresso.value = total
    form.querySelector('.dp-progresso span').textContent = total + ' de ' + casos.length + ' resolvidos'
    casos.forEach((caso, i) => {
      const rotulo = 'Caso ' + (i + 1) + ' · ' + caso.titulo
      seletor.options[i].text = respostas.has(i) ? rotulo + ' ✓' : rotulo
    })
    campos.disabled = respostas.has(indice)
    testar.textContent = campos.disabled ? 'Próximo caso' : 'Verificar'
    testar.hidden = total === casos.length
  }

  function prever() {
    const campo = campos.querySelector('input[name=caminho]')
    if (!campo) return
    const url = destino(casos[indice], campo.value)
    campos.querySelector('.dp-url code').textContent = url?.href || '—'
  }

  function mostrarCorrecao() {
    resultado.dataset.acerto = 'true'
    resultado.textContent = 'Correto! ' + casos[indice].explicacao
  }

  function abrir(i) {
    indice = i
    seletor.value = String(i)
    const caso = casos[i]
    registro.innerHTML = caso.pistas.map(([nome, texto]) => `<dt>${nome}</dt><dd>${texto}</dd>`).join('')
    campos.innerHTML = `<legend>${caso.pergunta}</legend>` + montarCampos(caso)
    resultado.textContent = ''
    const dados = respostas.get(i) || rascunhos.get(i) || {}
    for (const campo of campos.elements) {
      if (campo.type === 'radio') campo.checked = campo.value === dados[campo.name]
      else campo.value = dados[campo.name] ?? ''
    }
    if (respostas.has(i)) mostrarCorrecao()
    prever()
    atualizar()
  }

  casos.forEach((_, i) => seletor.add(new Option('', String(i))))
  seletor.addEventListener('change', () => abrir(Number(seletor.value)))
  campos.addEventListener('input', () => {
    rascunhos.set(indice, Object.fromEntries(new FormData(form)))
    resultado.textContent = ''
    prever()
  })
  form.addEventListener('submit', (event) => {
    event.preventDefault()
    if (respostas.has(indice)) {
      if (respostas.size === casos.length) return
      let proximo = indice
      do proximo = (proximo + 1) % casos.length
      while (respostas.has(proximo))
      abrir(proximo)
      seletor.focus()
      return
    }

    const caso = casos[indice]
    const dados = Object.fromEntries(new FormData(form))
    const erro = caso.erro ? caso.erro(dados) : erroDeCaminho(caso, dados.caminho)
    if (erro) {
      resultado.dataset.acerto = 'false'
      resultado.textContent = erro
      const campo =
        campos.querySelector(':invalid') || campos.querySelector('input:checked, input[type=text], select')
      campo.focus()
      return
    }
    respostas.set(indice, dados)
    mostrarCorrecao()
    atualizar()
    if (respostas.size === casos.length) aoPassar?.()
    else testar.focus()
  })
  form.addEventListener('reset', (event) => {
    event.preventDefault()
    respostas.clear()
    rascunhos.clear()
    abrir(0)
    seletor.focus()
  })
  abrir(0)
}
