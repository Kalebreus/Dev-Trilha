const perfil = { followers: 1248, following: 0 }
const arquivos = ['index.js', 'githubApi.js', 'profileView.js']
const tarefas = [
  {
    nome: 'Seguidores',
    resposta: 'followers',
    dica: 'Conte quem acompanha este perfil. Neste exemplo, são 1.248 pessoas.'
  },
  {
    nome: 'Seguindo',
    resposta: 'following',
    dica: 'Conte as contas que este perfil acompanha. O valor zero também deve aparecer.'
  },
  {
    nome: 'Buscar os dados',
    codigo: 'fetchGithubUser',
    resposta: 'githubApi.js',
    dica: 'A função faz a requisição e lê o JSON. Escolha o módulo que conversa com a API.'
  },
  {
    nome: 'Exibir o perfil',
    codigo: 'renderProfile',
    resposta: 'profileView.js',
    dica: 'A função recebe os dados e atualiza o cartão no DOM. Escolha o módulo da interface.'
  },
  {
    nome: 'Coordenar o envio',
    codigo: 'submit',
    resposta: 'index.js',
    dica: 'O evento inicia a busca e encaminha o resultado à função de exibição. Escolha o ponto de entrada.'
  }
]

let instancia = 0

export function montarDesafio(container, onSuccess) {
  const id = 'dm-' + ++instancia
  const form = document.createElement('form')
  form.className = 'desafio-modulos'
  form.noValidate = true
  form.autocomplete = 'off'

  function pergunta(tarefa, i) {
    const opcoes = tarefa.codigo ? arquivos : Object.keys(perfil)
    return `
      <div class="dm-item">
        <label for="${id}-campo-${i}">
          ${tarefa.nome}
          ${tarefa.codigo ? `<code>${tarefa.codigo}</code>` : ''}
        </label>
        <select id="${id}-campo-${i}" required>
          <option value="">Escolha</option>
          ${opcoes.map(opcao => `<option>${opcao}</option>`).join('')}
        </select>
        <span class="dm-dica" id="${id}-dica-${i}"></span>
      </div>`
  }

  form.innerHTML = `
    <div class="dm-grupos">
      <fieldset>
        <legend><span>1</span> Contadores do perfil</legend>
        <p>Este perfil tem 1.248 seguidores e ainda não segue ninguém. Escolha a propriedade de cada contador.</p>
        ${tarefas.slice(0, 2).map(pergunta).join('')}
        <div class="dm-previa" aria-live="polite" aria-atomic="true">
          <small>Prévia do perfil</small>
          <dl>
            <div><dt>Seguidores</dt><dd>—</dd></div>
            <div><dt>Seguindo</dt><dd>—</dd></div>
          </dl>
        </div>
      </fieldset>
      <fieldset>
        <legend><span>2</span> Módulos JavaScript</legend>
        <p>Em qual arquivo fica cada tarefa? Use um módulo para cada responsabilidade.</p>
        ${tarefas.slice(2).map((tarefa, i) => pergunta(tarefa, i + 2)).join('')}
      </fieldset>
    </div>
    <div class="dm-acoes">
      <button type="submit" class="btn">Testar solução</button>
      <button type="reset" class="secondary">Reiniciar</button>
    </div>
    <div role="status" class="dm-resultado" aria-atomic="true"></div>
    <details>
      <summary>Solução comentada</summary>
      <p><code>userData.followers</code> conta quem segue o perfil. <code>userData.following</code> conta quem ele segue. Use <code>userData.following ?? "—"</code> para preservar o zero. O operador <code>||</code> trocaria esse valor por um traço.</p>
      <ol>
        <li>Em <code>index.js</code>, o evento <code>submit</code> inicia a busca. A função que trata o envio chama <code>event.preventDefault()</code> para evitar que o navegador recarregue a página.</li>
        <li>Em <code>githubApi.js</code>, <code>fetchGithubUser</code> consulta o GitHub, verifica a resposta e devolve os dados.</li>
        <li>Quando a busca termina, <code>index.js</code> entrega os dados a <code>renderProfile</code>, em <code>profileView.js</code>. Esse módulo monta o cartão e exibe os dois contadores.</li>
      </ol>
    </details>`
  container.replaceChildren(form)

  const campos = [...form.querySelectorAll('select')]
  const numeros = form.querySelectorAll('dd')
  const dicas = form.querySelectorAll('.dm-dica')
  const resultado = form.querySelector('.dm-resultado')

  function atualizarPrevia() {
    numeros.forEach((numero, i) => {
      const valor = perfil[campos[i].value]
      numero.textContent = valor?.toLocaleString('pt-BR') ?? '—'
    })
  }

  function limparCampo(i) {
    campos[i].removeAttribute('aria-invalid')
    campos[i].removeAttribute('aria-describedby')
    dicas[i].textContent = ''
  }

  campos.forEach((campo, i) => {
    campo.addEventListener('change', () => {
      limparCampo(i)
      resultado.textContent = ''
      if (i < numeros.length) atualizarPrevia()
    })
  })

  form.addEventListener('reset', () => {
    campos.forEach((_, i) => limparCampo(i))
    numeros.forEach(numero => { numero.textContent = '—' })
    form.querySelector('details').open = false
    resultado.textContent = ''
    campos[0].focus()
  })

  form.addEventListener('submit', event => {
    event.preventDefault()
    atualizarPrevia()
    const erros = []
    campos.forEach((campo, i) => {
      limparCampo(i)
      const tarefa = tarefas[i]
      const correto = campo.value === tarefa.resposta
      campo.setAttribute('aria-invalid', String(!correto))
      if (correto) return
      dicas[i].textContent = campo.value ? tarefa.dica : 'Escolha uma opção.'
      campo.setAttribute('aria-describedby', dicas[i].id)
      erros.push(campo)
    })
    resultado.dataset.acerto = String(!erros.length)
    if (erros.length) {
      const acertos = campos.length - erros.length
      resultado.textContent = `${acertos} de ${campos.length} respostas corretas. Confira as dicas junto aos campos.`
      erros[0].focus()
      return
    }
    resultado.textContent = '5 de 5 corretas! Os contadores preservam o zero e cada módulo tem sua responsabilidade.'
    onSuccess?.()
  })
}
