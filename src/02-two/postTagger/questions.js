// 'como' and 'que' are conjunctions - 'faz como eu', 'disse que sim'
// but they lead a question, too - 'Como te chamas?', 'Que horas são?', 'Por que choras?'
const leads = new Set('e,mas,então,ou'.split(','))
// what the question-words are, in a statement
const relatives = { onde: 'Conjunction', aonde: 'Conjunction', quando: 'Conjunction', quem: 'Pronoun' }

// verbs that ask, or answer - 'não sei [onde] ele mora', 'perguntou [quando] chegam', 'diz-me [quem] veio'
const asks = /^(sei$|sab|soub|saib|pergunt|descobr|descubr|expli[cq]|imagin|lembr|esque[cç]|entend|perceb|compreend|decid|adivinh|ignor)/
// .. these are said of a place, or a person, but 'disse quando chegou' is a time
const tells = /^(di[zg]|diss|dir[eáí]|vej|vê|viu$|vimos$|viram$|ver$|mostr|cont[aeo]|conhe[cç])/
const loose = new Set('quando,como'.split(','))
const skips = ['Adverb', 'Pronoun', 'Negative']
// is this word the object of a verb of asking?
const isIndirect = function (terms, n) {
  let i = n - 1
  // 'não sei bem onde', 'diz-me onde'
  for (let k = 0; k < 2 && i > 0 && skips.some((tag) => terms[i].tags.has(tag)) && !/[,;:]/.test(terms[i].post); k += 1) {
    i -= 1
  }
  const verb = terms[i]
  if (i < 0 || i === n || !verb.tags.has('Verb') || /[,;:]/.test(verb.post)) {
    return false
  }
  return asks.test(verb.normal) || (tells.test(verb.normal) && !loose.has(terms[n].normal))
}

const tagQuestions = function (view) {
  const world = view.world
  const setTag = world.methods.one.setTag
  view.docs.forEach((terms) => {
    const last = terms[terms.length - 1]
    if (!last) {
      return
    }
    if (!/\?/.test(last.post)) {
      // outside of a question, these join two clauses - 'a casa onde moro', 'quando chego, ligo'
      terms.forEach((term, n) => {
        const isShout = n === 0 && /!/.test(last.post)
        const isWord = relatives.hasOwnProperty(term.normal) || term.normal === 'como'
        if (isWord && n > 0 && n < terms.length - 1 && isIndirect(terms, n)) {
          // 'não sei como ele faz'
          if (!term.tags.has('QuestionWord')) {
            term.tags.clear()
            setTag([term], 'QuestionWord', world, false, 'indirect-question')
          }
          return
        }
        if (term.tags.has('QuestionWord') && relatives.hasOwnProperty(term.normal) && !isShout) {
          term.tags.clear()
          setTag([term], relatives[term.normal], world, false, 'relative-word')
        }
      })
      return
    }
    // 'E como ..?'
    let i = terms[1] && leads.has(terms[0].normal) ? 1 : 0
    const term = terms[i]
    const next = terms[i + 1]
    // 'Por que ..?', 'Por quê?'
    if (term.normal === 'por' && next && next.normal === 'que') {
      next.tags.clear()
      setTag([next], 'QuestionWord', world, false, 'por-que')
      return
    }
    // 'Porque choras?'
    const isWord = term.normal === 'como' || term.normal === 'porque' || term.normal === 'que'
    if (isWord && !term.tags.has('QuestionWord')) {
      term.tags.clear()
      setTag([term], 'QuestionWord', world, false, 'question-start')
    }
  })
}
export default tagQuestions
