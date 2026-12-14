// Dias de março da mesma conta fictícia. A criação e a atualização têm ordens distintas.
const projetos = [
  ['atlas', 1, 27], ['trilhas', 2, 14], ['agenda', 3, 20], ['cores', 4, 25],
  ['mosaico', 5, 18], ['rotas', 6, 19], ['calendario', 7, 31], ['notas', 8, 29],
  ['consultas', 9, 23], ['quiz', 10, 22], ['clima', 11, 16], ['receitas', 12, 24]
].map(([nome, created, updated]) => ({ nome, created, updated }))

const itens = [
  {
    nome: 'Itens por página',
    resposta: '10',
    opcoes: ['5', '10', '30'],
    dica: 'O parâmetro per_page define o limite de cada página. Peça dez registros de uma vez.'
  },
  {
    nome: 'Ordenação',
    resposta: 'updated',
    opcoes: ['updated', 'created'],
    dica: 'created considera a criação. Um projeto antigo pode ter acabado de mudar.'
  },
  {
    nome: 'Esperar a busca',
    resposta: 'await',
    opcoes: ['async', 'return', 'await'],
    dica: 'async declara a função assíncrona. Dentro dela, aguarde a promessa antes de usar o array.'
  },
  {
    nome: 'Gerar um cartão por item',
    resposta: 'map',
    opcoes: ['filter', 'map', 'forEach'],
    dica: 'filter seleciona itens e forEach devolve undefined. Você precisa de um novo array com os resultados de createRepoCard.'
  },
  {
    nome: 'Ativar a grade CSS',
    resposta: 'grid',
    opcoes: ['block', 'flex', 'grid'],
    dica: 'A regra grid-template-columns só organiza as colunas em um contêiner de grade.'
  }
]

let instancia = 0

function createRepoCard(projeto) {
  const cartao = document.createElement('li')
  const data = document.createElement('span')
  data.textContent = projeto.dia + '/03'
  cartao.append(projeto.nome, data)
  return cartao
}

export function montarDesafio(container, onSuccess) {
  const id = 'dr-' + ++instancia
  const form = document.createElement('form')
  form.className = 'desafio-repos'
  form.autocomplete = 'off'
  form.noValidate = true

  function lacuna(i, antes, depois = '') {
    const item = itens[i]
    return `<div class="dr-lacuna">
      <label for="${id}-campo-${i}">${item.nome}</label>
      <div><code>${antes}</code><select required id="${id}-campo-${i}">
        <option value="">…</option>
        ${item.opcoes.map(opcao => `<option>${opcao}</option>`).join('')}
      </select><code>${depois}</code></div>
      <div class="dr-dica" id="${id}-dica-${i}"></div>
    </div>`
  }

  form.innerHTML = `
    <p>Mostre os dez projetos atualizados mais recentemente. Complete a consulta, aguarde a resposta dentro da função <code>async</code> e transforme cada projeto em um cartão da grade.</p>
    <div class="dr-paineis">
      <div>
        <div class="dr-parametros">
          ${lacuna(0, 'per_page=')}
          ${lacuna(1, 'sort=')}
        </div>
        ${lacuna(2, 'const repos = ', ' buscarRepos()')}
        ${lacuna(3, 'const cards = repos.', '(createRepoCard)')}
        ${lacuna(4, 'display: ', ';')}
      </div>
      <div class="dr-previa">
        <small>Prévia com dados fictícios</small>
        <code class="dr-url"></code>
        <div class="dr-resumo" role="status" aria-atomic="true"></div>
        <ul aria-label="Projetos da prévia"></ul>
      </div>
    </div>
    <div class="dr-acoes">
      <button class="btn" type="submit">Testar solução</button>
      <button class="secondary" type="reset">Reiniciar</button>
    </div>
    <div class="dr-resultado" role="status" aria-atomic="true"></div>
    <details>
      <summary>Solução comentada</summary>
      <ol>
        <li>Use <code>per_page=10&amp;sort=updated&amp;direction=desc</code>. A API ordena por atualização antes de entregar até dez itens. Aqui, “calendario” foi criado em 7 de março e atualizado no dia 31. Por isso ele abre a lista.</li>
        <li>Na função <code>async</code>, escreva <code>const repos = await buscarRepos()</code>. Se a promessa resolver com sucesso, você terá o array de repositórios.</li>
        <li>Use <code>const cards = repos.map(createRepoCard)</code>. Passe a função para que o método a chame uma vez por projeto. Se ela retornar elementos do DOM, insira-os com <code>lista.replaceChildren(...cards)</code>.</li>
        <li>Combine <code>display: grid</code> com <code>grid-template-columns: repeat(auto-fit, minmax(min(100%, 118px), 1fr))</code>. A grade cria quantas colunas couberem e pode encolher abaixo de 118 px em telas estreitas.</li>
      </ol>
    </details>`
  container.replaceChildren(form)
  const campos = [...form.querySelectorAll('select')]
  const dicas = form.querySelectorAll('.dr-dica')
  const url = form.querySelector('.dr-url')
  const resumo = form.querySelector('.dr-resumo')
  const lista = form.querySelector('ul')
  const resultado = form.querySelector('.dr-resultado')

  function prever() {
    const [limite, ordem, espera, metodo, display] = campos.map(campo => campo.value)
    url.textContent = '/users/ana/repos?per_page=' + (limite || '…') +
      '&sort=' + (ordem || '…') + '&direction=desc'
    lista.replaceChildren()
    lista.style.removeProperty('display')
    if (!ordem || !limite) {
      resumo.textContent = 'Escolha a quantidade e a ordenação para consultar os 12 projetos do exemplo.'
      return
    }
    const repos = projetos
      .map(repo => ({ nome: repo.nome, dia: repo[ordem] }))
      .sort((a, b) => b.dia - a.dia)
      .slice(0, Number(limite))
    const total = repos.length + ' de 12 projetos'
    const data = ordem === 'updated' ? 'atualização' : 'criação'
    if (espera !== 'await' || metodo !== 'map') {
      const passo = espera !== 'await' ? 'Aguarde a busca.' : 'Crie os cartões do array.'
      resumo.textContent = total + ' por ' + data + '. ' + passo
      lista.className = 'dr-dados'
      for (const repo of repos.slice(0, 3)) {
        const linha = document.createElement('li')
        linha.textContent = repo.nome + ' · ' + repo.dia + '/03'
        lista.append(linha)
      }
      const resto = document.createElement('li')
      resto.textContent = '+ ' + (repos.length - 3) + ' projetos'
      lista.append(resto)
      return
    }
    const layout = display === 'grid' ? 'Grade' : display === 'flex' ? 'Linhas flexíveis' : 'Lista'
    resumo.textContent = layout + ' · ' + total + ' por ' + data
    lista.className = 'dr-cartoes'
    lista.style.display = display || 'block'
    lista.replaceChildren(...repos.map(createRepoCard))
  }

  function limparCampo(i) {
    campos[i].removeAttribute('aria-invalid')
    campos[i].removeAttribute('aria-describedby')
    dicas[i].textContent = ''
    resultado.textContent = ''
  }

  campos.forEach((campo, i) => campo.addEventListener('change', () => {
    limparCampo(i)
    prever()
  }))

  form.addEventListener('reset', () => {
    campos.forEach((campo, i) => {
      campo.value = ''
      limparCampo(i)
    })
    form.querySelector('details').open = false
    prever()
    campos[0].focus()
  })

  form.addEventListener('submit', event => {
    event.preventDefault()
    prever()
    const erros = []
    campos.forEach((campo, i) => {
      limparCampo(i)
      const correto = campo.value === itens[i].resposta
      campo.setAttribute('aria-invalid', String(!correto))
      if (correto) return
      dicas[i].textContent = campo.value ? itens[i].dica : 'Escolha uma opção.'
      campo.setAttribute('aria-describedby', dicas[i].id)
      erros.push(campo)
    })
    resultado.dataset.acerto = String(!erros.length)
    if (erros.length) {
      resultado.textContent = `${campos.length - erros.length} de 5 corretas. Confira as dicas junto aos campos.`
      erros[0].focus()
      return
    }
    resultado.textContent = '5 de 5 corretas! Os dez cartões estão em ordem decrescente de atualização.'
    onSuccess?.()
  })
  prever()
}
