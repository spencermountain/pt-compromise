import { getStr, has, hasAny, hasPunct, isNoun, isFinite, retagger } from './_lib.js'
import { getParticiple } from './copula-adjective.js'

// quantifiers are determiners before a noun - 'todos os dias', 'muita água', 'algum tempo'
// (the lexicon has them as determiners - but 'muito', 'pouco' and 'tanto' as adverbs)

// 'muito vinho', 'pouco tempo' - but 'muito bom', 'gosto muito'
const adverbs = new Set('muito,pouco,tanto,bastante'.split(','))
// 'outro dia', 'outras pessoas' - but 'o outro carro' has its article
const others = new Set('outro,outra,outros,outras'.split(','))
// participles that are a noun, too - 'com muito cuidado'
const nouny = new Set('cuidado,sentido,significado,resultado,pecado,ruído,pedido,conteúdo,tecido,passado,estado,mercado,cozido,gelado,recado,cuidados'.split(','))
// alone, they are pronouns - 'todos sabem', 'gosto de muitos', 'nenhum veio'
const pronouns = new Set('todo,toda,todos,todas,muitos,muitas,poucos,poucas,algum,alguma,alguns,algumas,nenhum,nenhuma,vários,várias,ambos,ambas,tantos,tantas'.split(','))
// the words of a noun-phrase, after its quantifier - 'todos os meus três amigos'
const phrase = ['Determiner', 'Possessive', 'Adjective', 'Value']

const tagQuantifiers = function (view) {
  const world = view.world
  const retag = retagger(world)
  view.docs.forEach((terms) => {
    terms.forEach((term, i) => {
      const str = getStr(term)
      const prev = terms[i - 1]
      const next = hasPunct(term) ? null : terms[i + 1]
      if (adverbs.has(str) && has(term, 'Adverb')) {
        // 'é muito homem' is rare, and 'está muito cansada' is not - where the tagger guessed a noun
        const isDescribed = has(prev, 'Copula') || (next && getParticiple(next.normal, world))
        if (isNoun(next) && !has(next, 'ProperNoun') && !isDescribed) {
          retag(term, 'Determiner', 'quantifier-noun')
        } else if (has(prev, 'Preposition') && !hasPunct(prev) && hasAny(next, ['PastParticiple', 'Noun']) && !has(next, 'ProperNoun') && nouny.has(next.normal)) {
          // 'com muito cuidado', 'sem muito sentido' - a participle that is a noun, after a preposition
          retag(term, 'Determiner', 'quantifier-noun')
          retag(next, 'Noun', 'quantifier-noun')
        }
        return
      }
      if (others.has(str) && has(term, 'Adjective')) {
        const noun = has(next, 'Adjective') ? terms[i + 2] : next
        const hasArticle = hasAny(prev, ['Determiner', 'Possessive']) && !hasPunct(prev)
        // 'outro dia', and 'o outro carro', 'a outra margem'
        if (isNoun(noun)) {
          retag(term, 'Determiner', 'quantifier-noun')
        } else if (!hasArticle && (!next || isFinite(next))) {
          // 'um corre, outro anda', 'uns ficam e outros partem'
          retag(term, 'Pronoun', 'quantifier-pronoun')
        }
        return
      }
      if (pronouns.has(str) && has(term, 'Determiner')) {
        // 'o dia todo', 'a vida toda' follow their noun
        const isAfter = isNoun(prev) && !hasPunct(prev)
        if (!isAfter && !isNoun(next) && !hasAny(next, phrase)) {
          retag(term, 'Pronoun', 'quantifier-pronoun')
        }
      }
    })
  })
}
export default tagQuantifiers
