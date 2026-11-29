// greetings that are other words too, so not in the lexicon -
// 'obrigado' is a participle ('foi obrigado a sair'), 'desculpa' is a noun and a verb, 'bom dia' is a good day

// 'Bom dia!', 'Olá, boa tarde.'
const greetings = { bom: ['dia'], boa: ['tarde', 'noite', 'sorte', 'viagem'], de: ['nada'], com: ['licença'] }
// said on their own
const words = new Set('obrigado,obrigada,obrigadinho,adeus,parabéns,desculpa,desculpe,desculpem,perdão,claro,saúde,socorro,cuidado'.split(','))

// is this term at the start of a sentence, or after a comma or another greeting?
const isStart = function (terms, i) {
  const prev = terms[i - 1]
  return !prev || /[,;:!?.—–-]/.test(prev.post) || prev.tags.has('Expression')
}
// .. and is it the end of one - 'Obrigado!', 'Desculpe, senhor'
const isEnd = function (terms, i) {
  return !terms[i + 1] || /[,;:!?.]/.test(terms[i].post)
}

const tagExpressions = function (view) {
  const world = view.world
  const setTag = world.methods.one.setTag
  const tag = function (list) {
    list.forEach((term) => term.tags.clear())
    setTag(list, 'Expression', world, false, 'greeting')
  }
  view.docs.forEach((terms) => {
    terms.forEach((term, i) => {
      const str = term.normal
      const next = terms[i + 1]
      // 'Muito obrigado' is done from its second word
      const start = terms[i - 1] && /^muit[oa]$/.test(terms[i - 1].normal) ? i - 1 : i
      if (!isStart(terms, start)) {
        return
      }
      // 'Bom dia', 'De nada'
      if (greetings.hasOwnProperty(str) && next && greetings[str].includes(next.normal) && isEnd(terms, i + 1)) {
        tag([term, next])
        return
      }
      // 'Obrigado!', 'Muito obrigada pela ajuda', 'Desculpe, onde fica ..'
      const isThanks = str.startsWith('obrigad') && (isEnd(terms, i) || /^(por|pel[oa]s?)$/.test(next.normal))
      // 'Adeus Maria', but 'o adeus' is a noun
      const isBye = str === 'adeus' && next && !next.tags.has('Verb')
      if (words.has(str) && (isThanks || isBye || isEnd(terms, i))) {
        tag(terms.slice(start, i + 1))
      }
    })
  })
}
export default tagExpressions
