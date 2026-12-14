// As quatro chaves numéricas preservam o progresso da primeira versão.
const storage = (() => {
  const memory = new Map()
  const prefix = 'devtrilha:'
  return {
    get(key) {
      if (memory.has(key)) return memory.get(key)
      try {
        return localStorage.getItem(prefix + key)
      } catch {
        return null
      }
    },
    save(key, value) {
      try {
        localStorage.setItem(prefix + key, value)
        memory.delete(key)
        return true
      } catch {
        memory.set(key, String(value))
        return false
      }
    },
  }
})()

;(() => {
  const $ = (sel) => document.querySelector(sel)
  const all = (sel) => [...document.querySelectorAll(sel)]
  const { get, save } = storage
  const page = document.body.dataset.page
  const keys = {
    plano: '1',
    basico: '2',
    busca: 'busca',
    seguidores: 'seguidores',
    repositorios: 'repositorios',
    intermediario: '3',
    avancado: '4',
    pages: 'pages',
  }
  const lessons = Object.keys(keys)
  const done = (name) => get(keys[name]) === '1'
  const favorite = (name) => get('fav:' + name) === 'true'
  const svg = (icon) => '<i data-lucide="' + icon + '" aria-hidden="true"></i>'
  function setTitle(el, title) {
    el.title = title
    el.setAttribute('aria-label', title)
  }
  function setTheme(light) {
    document.body.classList.toggle('light', light)
    $('#theme').innerHTML = svg(light ? 'moon' : 'sun')
    setTitle($('#theme'), light ? 'Usar tema escuro' : 'Usar tema claro')
    lucide.createIcons()
  }
  $('#theme').onclick = () => {
    const light = !document.body.classList.contains('light')
    setTheme(light)
    save('light', light)
  }
  const narrow = matchMedia('(max-width: 940px)')
  function setMenu(open) {
    const modal = open && narrow.matches
    document.body.classList.toggle('closed', !open)
    document.body.classList.toggle('drawer', modal)
    $('#menu').setAttribute('aria-expanded', String(open))
    $('#sidebar').inert = !open
    $('main').inert = modal
    $('#scrim').hidden = !modal
    if (modal) $('#close-menu').focus()
  }
  function close() {
    setMenu(false)
    $('#menu').focus()
  }
  function configure() {
    $('#menu').innerHTML = svg(narrow.matches ? 'menu' : 'panel-left')
    setMenu(!narrow.matches && get('collapsed') !== 'true')
    lucide.createIcons()
  }
  configure()
  narrow.addEventListener('change', configure)
  $('#menu').onclick = () => {
    const open = $('#sidebar').inert
    setMenu(open)
    if (!narrow.matches) save('collapsed', !open)
  }
  $('#scrim').onclick = $('#close-menu').onclick = close
  document.addEventListener('keydown', (e) => {
    if (!document.body.classList.contains('drawer')) return
    if (e.key === 'Escape') close()
    if (e.key === 'Tab') {
      const links = all('#sidebar a,#close-menu')
      if (
        (e.shiftKey && document.activeElement === links[0]) ||
        (!e.shiftKey && document.activeElement === links.at(-1))
      ) {
        e.preventDefault()
        links[e.shiftKey ? links.length - 1 : 0].focus()
      }
    }
  })
  if (keys[page]) {
    save('last', page)
    $('#fav').dataset.book = page
    $('#done').onclick = () => {
      save(keys[page], 1)
      location.assign($('#done').dataset.next)
    }
    $('#skip').onclick = (e) => {
      if (done(page)) {
        e.preventDefault()
        save(keys[page], 0)
        refresh()
      }
    }
  }
  let filter = 'all'
  function showRows() {
    if (page !== 'index') return
    const rows = all('[data-lesson]')
    for (const row of rows) {
      const key = row.dataset.lesson
      row.hidden = filter === 'fav' ? !favorite(key) : filter === 'todo' && done(key)
      row.classList.toggle('finished', done(key))
      const state = row.querySelector('small')
      state.querySelector('.check')?.remove()
      if (done(key)) state.insertAdjacentHTML('beforeend', '<span class="check"> ✓ Concluída</span>')
    }
    $('#empty').hidden = rows.some((row) => !row.hidden)
    $('#empty').textContent =
      filter === 'fav'
        ? 'Use o marcador ao lado de uma aula para adicioná-la às favoritas.'
        : 'Você concluiu todas as aulas. Escolha “Todas” para revisar.'
  }
  all('[data-filter]').forEach(
    (btn) =>
      (btn.onclick = () => {
        filter = btn.dataset.filter
        all('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)))
        showRows()
      }),
  )
  all('[data-book]').forEach(
    (btn) =>
      (btn.onclick = () => {
        const name = btn.dataset.book
        save('fav:' + name, !favorite(name))
        refresh()
        if (btn.closest('[hidden]')) $('[data-filter="fav"]').focus()
      }),
  )
  function refresh() {
    setTheme(get('light') === 'true')
    for (const name of lessons) {
      const number = $('[data-route="' + name + '"] .number')
      number.innerHTML = done(name) ? svg('circle-check') : '0' + (lessons.indexOf(name) + 1)
      if (done(name)) number.setAttribute('aria-label', 'Concluída')
      else number.removeAttribute('aria-label')
    }
    const count = lessons.filter(done).length
    $('#sidebar progress').value = count
    $('#percent').textContent = Math.round((count / lessons.length) * 100) + '%'
    $('#count').textContent = count + ' de ' + lessons.length + ' aulas concluídas'
    if (keys[page]) {
      $('#skip').textContent = done(page) ? 'Marcar como pendente' : 'Avançar sem concluir'
      $('#done').innerHTML = (done(page) ? 'Próxima aula' : 'Concluir e avançar') + svg('arrow-right')
      if (done(page) && page === 'pages') $('#done').innerHTML = 'Ir ao laboratório' + svg('arrow-right')
    }
    if (page === 'index') {
      const last = get('last')
      const next = lessons.includes(last) && !done(last) ? last : lessons.find((name) => !done(name))
      $('#resume').href = (next || 'lab') + '.html'
      const nextTitle = next ? $('[data-lesson="' + next + '"] strong').textContent : 'Laboratório'
      $('#resume').title = nextTitle
      $('#resume span').textContent = !next
        ? 'Ir ao laboratório'
        : count || last
          ? 'Continuar trilha'
          : 'Começar trilha'
      showRows()
    }
    all('[data-book]').forEach((btn) => {
      const name = btn.dataset.book
      const active = favorite(name)
      const title = btn.closest('.lesson-row')?.querySelector('strong')?.textContent || 'esta aula'
      setTitle(btn, active ? 'Remover dos favoritos — ' + title : 'Favoritar ' + title)
      btn.setAttribute('aria-pressed', String(active))
    })
    all('[type=checkbox]').forEach((c) => (c.checked = get(c.id) === 'true'))
    lucide.createIcons()
  }
  refresh()
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      configure()
      refresh()
    }
  })
  window.addEventListener('storage', refresh)
  all('[type=checkbox]').forEach((c) => (c.onchange = () => save(c.id, c.checked)))
  const forms = all('[data-answer]')
  function score() {
    $('#score').textContent =
      forms.filter((f) => get(f.dataset.answer)).length + ' de ' + forms.length + ' resolvidas'
  }
  forms.forEach((f) => {
    const a = f.dataset.answer
    const out = f.nextElementSibling
    if (get(a)) out.textContent = '✓ Já resolvida'
    score()
    f.onsubmit = (e) => {
      e.preventDefault()
      const v = f.querySelector('input').value.trim()
      if (v === a || (a === 'trim' && ['trim()', '.trim()', 'campo.value.trim()'].includes(v))) {
        save(a, 1)
        out.textContent = '✓ Correto!'
        score()
      } else out.textContent = 'Revise a resposta e tente novamente. A resolução está abaixo.'
    }
  })
})()
