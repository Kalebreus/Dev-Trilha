import { montarDesafio } from './desafio.js'
import { iniciarAula } from './aula.js'
import { criarPrevia } from './previa.js'

const { selectView } = criarPrevia()
iniciarAula({
  montarDesafio,
  onStep(id, focus) {
    if (id === 'json' || id === 'perfil' || !focus) selectView(id === 'json' ? 'json' : 'profile')
  },
})
