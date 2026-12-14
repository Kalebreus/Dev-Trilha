const lacunas = [
  {
    nome: 'Preparar o login',
    resposta: 'trim',
    opcoes: ['split', 'trim', 'slice'],
    dicas: {
      split: 'split() devolve um array. O login deve continuar sendo uma string.',
      slice: 'slice() sem argumentos mantém todos os espaços nas pontas.'
    },
    explicacao: 'trim() remove espaços no início e no fim. Assim, “ octocat ” vira “octocat”.'
  },
  {
    nome: 'Enviar a requisição',
    resposta: 'fetch',
    opcoes: ['fetch', 'alert', 'encodeURI'],
    dicas: {
      alert: 'alert() exibe uma mensagem no navegador. A API precisa receber uma requisição HTTP.',
      encodeURI: 'encodeURI() prepara uma URL. Ainda falta enviá-la ao GitHub.'
    },
    explicacao: 'fetch(url) inicia a requisição. O primeiro await aguarda a resposta HTTP.'
  },
  {
    nome: 'Verificar o sucesso da resposta HTTP',
    resposta: 'ok',
    opcoes: ['status', 'url', 'ok'],
    dicas: {
      status: 'status vale 200 ou 404, por exemplo. Ambos são números diferentes de zero, então !r.status seria falso nos dois casos.',
      url: 'Uma resposta 404 também pode ter uma URL. A condição precisa distinguir sucesso de erro.'
    },
    explicacao: 'r.ok vale true para códigos de 200 a 299. Com um 404, fetch ainda entrega uma resposta, mas !r.ok entra no bloco de erro.'
  },
  {
    nome: 'Ler os dados do perfil',
    resposta: 'json',
    opcoes: ['text', 'json', 'blob'],
    dicas: {
      text: 'text() devolve o conteúdo como texto. Para acessar perfil.login, você precisa do objeto já interpretado.',
      blob: 'blob() serve para dados como imagens. Aqui você quer ler as propriedades do perfil.'
    },
    explicacao: 'r.json() lê o corpo e interpreta o JSON. O segundo await entrega o objeto com campos como login e avatar_url.'
  }
]

let instancia = 0

export function montarDesafio(container, onSuccess) {
  const id = 'desafio-' + ++instancia
  const form = document.createElement('form')
  form.className = 'desafio'
  form.autocomplete = 'off'
  form.noValidate = true

  function campo(i) {
    const { nome, opcoes } = lacunas[i]
    return `<select required aria-label="Lacuna ${i + 1}. ${nome}">
      <option value="">${i + 1} …</option>
      ${opcoes.map(opcao => `<option>${opcao}</option>`).join('')}
    </select>`
  }

  // Somente o código fixo da aula entra no HTML. Nenhum trecho é executado.
  form.innerHTML = `
    <p>Complete as quatro lacunas para transformar o login digitado em um objeto de perfil. A correção funciona sem consultar o GitHub.</p>
    <div class="d-editor">
      <div><b>async function</b> buscar(entrada) {</div>
      <div><b>const</b> login = entrada.${campo(0)}()</div>
      <div><b>if</b> (!login) <b>throw</b> Error(<span>"Informe o login"</span>)</div>
      <div><b>const</b> url = <span>"https://api.github.com/users/"</span> + encodeURIComponent(login)</div>
      <div><b>const</b> r = <b>await</b> ${campo(1)}(url)</div>
      <div><b>if</b> (!r.${campo(2)}) <b>throw</b> Error(<span>"HTTP "</span> + r.status)</div>
      <div><b>const</b> perfil = <b>await</b> r.${campo(3)}()</div>
      <div><b>return</b> perfil</div>
      <div>}</div>
    </div>
    <div class="d-acoes">
      <button type="submit" class="btn">Testar solução</button>
      <button type="reset" class="secondary">Reiniciar</button>
    </div>
    <div class="d-retorno" role="status" aria-atomic="true"></div>
    <details>
      <summary>Solução comentada</summary>
      <ol>${lacunas.map(item => `<li>${item.explicacao}</li>`).join('')}</ol>
    </details>`
  container.replaceChildren(form)
  const campos = [...form.querySelectorAll('select')]
  const retorno = form.querySelector('.d-retorno')

  function limparCorrecao() {
    retorno.replaceChildren()
    retorno.removeAttribute('data-acerto')
    for (const campo of campos) {
      campo.removeAttribute('aria-invalid')
      campo.removeAttribute('aria-describedby')
    }
  }

  form.addEventListener('change', limparCorrecao)
  form.addEventListener('reset', () => {
    limparCorrecao()
    form.querySelector('details').open = false
    campos[0].focus()
  })

  form.addEventListener('submit', event => {
    event.preventDefault()
    limparCorrecao()
    const erros = document.createElement('ul')
    campos.forEach((campo, i) => {
      const item = lacunas[i]
      const correta = campo.value === item.resposta
      campo.setAttribute('aria-invalid', String(!correta))
      if (correta) return
      const dica = document.createElement('li')
      dica.id = id + '-dica-' + i
      dica.textContent = 'Lacuna ' + (i + 1) + '. ' + (item.dicas[campo.value] || 'Escolha uma das opções.')
      campo.setAttribute('aria-describedby', dica.id)
      erros.append(dica)
    })

    if (erros.childElementCount) {
      const acertos = campos.length - erros.childElementCount
      retorno.append(acertos + ' de 4 corretas. Revise as lacunas indicadas.', erros)
      return
    }
    retorno.dataset.acerto = 'true'
    retorno.textContent = '4 de 4 corretas! Com uma resposta 200 para “octocat”, perfil.login será “octocat”.'
    onSuccess?.()
  })
}
