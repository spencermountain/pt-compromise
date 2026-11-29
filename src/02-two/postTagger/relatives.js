import { getStr, has, hasAny, isFinite, isNoun, retagger } from './_lib.js'

// 'que' is a conjunction - 'disse que vinha', 'maior que eu'
// but after a noun, it is the pronoun that stands for it - 'o livro [que] comprei', 'a senhora [que] mora ao lado'

// 'mais caro que o carro', 'tanto dinheiro que..', 'o mesmo que tu' compare, or measure
const compares = new Set('mais,menos,tão,tanto,tanta,tantos,tantas,mesmo,mesma,mesmos,mesmas,melhor,pior,maior,menor'.split(','))
// nouns that a whole clause follows - 'uma vez que', 'de forma que', 'é pena que', 'tenho a certeza que'
const clauseNouns = new Set(
  'vez,forma,modo,maneira,sorte,pena,verdade,certeza,facto,fato,ideia,impressão,sensação,medo,esperança,dúvida,notícia,sinal,prova,caso,medida,condição,hipótese,possibilidade,opinião,conclusão'.split(',')
)
// verbs that say, or think, a clause - 'disse ao professor que o livro era bom'
const says = /^(di[zg]|diss|dir[eáí]|avis|inform|prome[ts]|garant|jur|cont[aeo]|expli[cq]|respond|pergunt|ped[ei]|pe[cç]o|lembr|escrev|mostr|ensin|convenc|confess|anunci|afirm|declar|sei$|sab|soub|ach|pens|acredit|esper)/

// is this noun the one that 'que' stands for?
const isHead = function (terms, n) {
  const term = terms[n]
  if (isNoun(term)) {
    return !clauseNouns.has(term.normal)
  }
  // 'a chaleira elétrica que comprámos', 'o verão passado que..'
  if (has(term, 'Adjective') && !/[,;:]/.test(terms[n - 1]?.post || '')) {
    return isNoun(terms[n - 1]) && !clauseNouns.has(terms[n - 1].normal)
  }
  return false
}

// does a clause begin after this word? - a verb, before the sentence, or its clause, ends
const hasClause = function (terms, i) {
  for (let n = i + 1; n < terms.length && n < i + 8; n += 1) {
    if (isFinite(terms[n])) {
      return true
    }
    if (/[,;:.!?]/.test(terms[n].post || '')) {
      return false
    }
  }
  return false
}

const relativeQue = function (view) {
  const retag = retagger(view.world)
  view.docs.forEach((terms) => {
    terms.forEach((term, i) => {
      if (term.normal !== 'que' || !has(term, 'Conjunction') || i === 0 || /[,;:.!?]/.test(term.post || '')) {
        return
      }
      const prev = terms[i - 1]
      // 'o cão, que se escondeu' - a comma may come between them, but nothing more
      if (/[;:.!?]/.test(prev.post || '') || !isHead(terms, i - 1) || !hasClause(terms, i)) {
        return
      }
      // look back over the clause that the noun is in
      let start = i - 1
      while (start > 0 && !/[,;:.!?]/.test(terms[start - 1].post || '')) {
        start -= 1
      }
      const before = terms.slice(start, i)
      // 'tem mais livros que eu', 'é tão alto que..'
      if (before.slice(-5).some((t) => compares.has(getStr(t)))) {
        return
      }
      // 'disse ao professor que..' - the clause is what was said
      const isSaid = before.some((t, n) => has(t, 'Verb') && says.test(t.normal) && hasAny(before[n + 1], ['Preposition', 'Pronoun']))
      if (isSaid) {
        return
      }
      retag(term, 'Pronoun', 'relative-que')
    })
  })
}
export default relativeQue
