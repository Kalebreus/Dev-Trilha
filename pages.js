import { iniciarAula } from './aula.js'
import { montarDesafio } from './desafio-pages.js'

const $ = (q) => document.querySelector(q)
const all = (q) => Array.from(document.querySelectorAll(q))
const owner = $('#owner')
const repo = $('#repo')
const asset = $('#asset')
const titles = { readme: 'Gerador de README', git: 'Comandos do Git', publicar: 'Teste de caminhos' }
let sort = storage.get('pages:order') === 'updated' ? 'updated' : 'created'
let existing = false
let step = 'projeto'

// O simulador compara caminhos com o ZIP original. Nenhum dado é enviado ao GitHub.
const files = [
  'index.html',
  'README.md',
  'src/css/reset.css',
  'src/css/responsive.css',
  'src/css/animations.css',
  'src/css/styles.css',
  'src/js/index.js',
  'src/js/githubApi.js',
  'src/js/profileView.js',
]
function choose(key, value) {
  all('[data-' + key + ']').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset[key] === value)))
}
all('[data-folder]').forEach(
  (b) =>
    (b.onclick = () => {
      const inner = b.dataset.folder === 'root'
      choose('folder', b.dataset.folder)
      $('#nested').hidden = inner
      $('#origin-name').textContent = inner ? 'visualizador/' : 'projetos/'
      $('#folder-box').classList.toggle('problem', !inner)
      $('#root-http').textContent = inner ? '200 OK' : '404 Not Found'
      $('#root-note').textContent = inner
        ? 'O servidor encontrou a página de entrada na pasta selecionada.'
        : 'O HTML ficou em /visualizador/index.html. Para abrir o site na raiz, publique o conteúdo da pasta interna.'
    }),
)
function buildReadme(login, name, url) {
  const order = sort === 'created' ? 'criação' : 'atualização'
  return [
    '# Visualizador de perfil do GitHub',
    '',
    'Consulte o perfil público de uma conta e explore seus projetos em uma única tela.',
    '',
    '[Abrir demonstração](' + url + ') · [Ver código](https://github.com/' + login + '/' + name + ')',
    '',
    '## Funcionalidades',
    '',
    '- Busca por login com clique ou Enter.',
    '- Avatar, nome, biografia e totais de seguidores e de contas seguidas.',
    '- Até dez repositórios em ordem decrescente de ' + order + ' com links, linguagem, estrelas e forks.',
    '',
    '## Tecnologias e decisões',
    '',
    'HTML, CSS e JavaScript com módulos ES. O navegador consulta a API REST do GitHub. O parâmetro `sort=' +
      sort +
      '` ordena os resultados antes da paginação, e `per_page=10` limita o tamanho da primeira página.',
    '',
    '## Como executar',
    '',
    'Use Git e Python 3 ou abra a pasta clonada com o Live Server no VS Code.',
    '',
    '```sh',
    'git clone https://github.com/' + login + '/' + name + '.git',
    'cd ' + name,
    'python -m http.server 8000 --bind 127.0.0.1',
    '```',
    '',
    'Com o servidor Python ativo, abra http://127.0.0.1:8000/. Para encerrá-lo, pressione Ctrl+C.',
    '',
    '## Teste manual',
    '',
    'Digite `octocat` e pressione Enter. Confira se o perfil aparece e se os links dos projetos abrem os repositórios correspondentes. Repita a busca pelo botão.',
    '',
    '## Publicação e limites',
    '',
    'Site estático no GitHub Pages. A consulta depende da conexão e está sujeita aos [limites da API](https://docs.github.com/pt/rest/using-the-rest-api/rate-limits-for-the-rest-api).',
    '',
    '## Créditos',
    '',
    'Projeto de estudo baseado no visualizador de perfil do curso DevQuest 2.0. Versão mantida por [' +
      login +
      '](https://github.com/' +
      login +
      ').',
    '',
  ].join('\n')
}

function checkFile(base) {
  const value = asset.value.trim()
  const root = new URL(base)
  let state = 'Caminho inválido'
  let reason = 'Informe o caminho de um arquivo do projeto.'
  let dest = ''
  let found = false
  if (value) {
    try {
      const url = new URL(value, root)
      if (url.origin !== root.origin || url.protocol !== 'https:' || url.username || url.password) {
        state = 'Fora do projeto'
        reason = 'O simulador verifica apenas os arquivos locais do ZIP.'
      } else {
        dest = url.href
        const atSite = url.pathname.startsWith(root.pathname)
        const path = atSite ? url.pathname.slice(root.pathname.length) || 'index.html' : ''
        found = files.includes(path)
        state = found ? 'Arquivo encontrado' : 'Arquivo ausente'
        const similar = files.find((file) => file.toLowerCase() === path.toLowerCase())
        reason = found
          ? 'O caminho corresponde a um arquivo do ZIP.'
          : !atSite
            ? 'O caminho saiu da pasta do repositório. Teste um caminho relativo, começando por ./.'
            : similar
              ? 'Confira maiúsculas e minúsculas. No projeto, o nome é ' + similar + '.'
              : 'Confira o diretório, o nome e a extensão na árvore do projeto.'
      }
    } catch {
      reason = 'Confira a sintaxe do caminho e tente novamente.'
    }
  }
  $('#asset-result').classList.toggle('problem', !found)
  $('#resource-state').textContent = state
  $('#asset-url').textContent = dest
  $('#asset-why').textContent = reason
  choose('path', value)
}
function update() {
  $('#copy-state').textContent = ''
  const login = owner.value.trim().toLowerCase()
  const name = repo.value.trim()
  const invalidLogin = login && (!/^[a-z\d]+(?:-[a-z\d]+)*$/.test(login) || login.length > 39)
  const invalidRepo =
    !/^[a-zA-Z\d_][a-zA-Z\d_.-]{0,99}$/.test(name) || /\.git$/i.test(name) || name.endsWith('.')
  const invalid = Boolean(invalidLogin || invalidRepo)
  owner.setAttribute('aria-invalid', String(!!invalidLogin))
  repo.setAttribute('aria-invalid', String(invalidRepo))
  $('#field-note').textContent = invalidLogin
    ? 'Use um login pessoal do GitHub, sem @ ou espaços.'
    : invalidRepo
      ? 'Comece o nome com uma letra, número ou _. Use apenas letras sem acento, números, pontos, _ e hífens. Omita a extensão .git.'
      : !login
        ? 'Exemplo com “seu-login”. Preencha seu login para personalizar.'
        : 'Confira os nomes no GitHub. Os dados ficam neste navegador.'
  for (const key of Object.keys(titles)) {
    const id = key === 'publicar' ? 'path' : key
    $('#' + id + '-box').hidden = key !== step || invalid
  }
  if (invalid) return
  const account = login || 'seu-login'
  const personal = name.toLowerCase() === account + '.github.io'
  const base = 'https://' + account + '.github.io/' + (personal ? '' : name + '/')
  $('#expected-url').textContent = base
  $('#url-note').textContent = personal
    ? 'Site da conta. A publicação ocupa a raiz do domínio.'
    : 'Endereço previsto de um site de projeto sem domínio personalizado. O nome do repositório faz parte do caminho.'
  $('#md').value = buildReadme(account, name, base)
  choose('sort', sort)
  choose('git', existing ? 'old' : 'new')
  const remote = 'https://github.com/' + account + '/' + name + '.git'
  $('#commands').textContent = existing
    ? 'git status\ngit branch --show-current\ngit remote -v\ngit fetch origin\ngit log --oneline --graph --all -8'
    : 'git init -b main\ngit status\ngit add index.html README.md src/\ngit diff --cached'
  $('#git-explain').textContent = existing
    ? 'Confira se a branch atual é main e se origin aponta para ' +
      remote +
      '. Se os nomes ou o histórico divergirem, consulte o guia antes de enviar.'
    : 'Para a pasta extraída do ZIP. Se a sua estrutura mudou, ajuste os nomes no git add. Confira os arquivos e a identidade de autoria antes do commit.'
  $('#publish-commands').textContent = existing
    ? 'git add README.md\ngit diff --cached\ngit commit -m "Atualiza a documentação"\ngit push origin main'
    : 'git commit -m "Adiciona o visualizador de perfil"\ngit remote add origin ' +
      remote +
      '\ngit push -u origin main'
  $('#git-next').textContent = existing
    ? 'Para um projeto já versionado, com origin configurado e apenas o README alterado'
    : 'Após a revisão, envie ao repositório vazio'
  checkFile(base)
}

for (const input of [owner, repo]) {
  const key = 'pages:' + input.id
  const saved = storage.get(key)
  if (saved) input.value = saved
  input.oninput = () => {
    update()
    storage.save(key, input.getAttribute('aria-invalid') === 'false' ? input.value.trim() : '')
  }
}
all('[data-sort]').forEach(
  (b) =>
    (b.onclick = () => {
      sort = b.dataset.sort
      storage.save('pages:order', sort)
      update()
    }),
)
all('[data-git]').forEach(
  (b) =>
    (b.onclick = () => {
      existing = b.dataset.git === 'old'
      update()
    }),
)
asset.oninput = () => checkFile($('#expected-url').textContent)
all('[data-path]').forEach(
  (b) =>
    (b.onclick = () => {
      asset.value = b.dataset.path
      asset.oninput()
    }),
)
all('[data-copy]').forEach(
  (b) =>
    (b.onclick = async () => {
      const el = document.getElementById(b.dataset.copy)
      const content = el.value ?? el.textContent
      try {
        await navigator.clipboard.writeText(content)
        $('#copy-state').textContent = 'Copiado para a área de transferência.'
      } catch {
        if (el.select) el.select()
        else window.getSelection().selectAllChildren(el)
        $('#copy-state').textContent = 'Texto selecionado. Use a opção Copiar do seu dispositivo.'
      }
    }),
)
$('#download-md').onclick = () => {
  const url = URL.createObjectURL(new Blob([$('#md').value], { type: 'text/markdown;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'README.md'
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
  $('#copy-state').textContent = 'Revise o arquivo baixado antes de substituir o README do projeto.'
}

iniciarAula({
  montarDesafio,
  onStep(id) {
    step = id
    $('#folder-box').hidden = id !== 'projeto'
    $('#custom-box').hidden = !titles[id]
    $('#tool-title').textContent = titles[id] || ''
    update()
  },
})
