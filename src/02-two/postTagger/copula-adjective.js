// the lexicon gives 'cara', 'interior' to a noun, 'bonita' to a name, and 'estreita' to a verb
// but after 'ser' or 'estar', a form of an adjective that we know is that adjective - 'é cara', 'são bonitas'

// 'é', 'era' describe a state - 'é parecida', 'eram casados' - but 'foi construída' is a passive verb
const serState = new Set('sou,és,é,somos,sois,são,era,eras,éramos,éreis,eram,seja,sejas,sejamos,sejais,sejam'.split(','))
// 'fica fechada', 'parece cansado', 'continua aberto'
const linking = /^(fi(c|qu)|pare[cç]|continu|permane[cç])/

// participles that are the name of a dish - 'é gelado de morango', 'é um assado de vitela' - but 'é feito de madeira'
const dishes = new Set('gelado,assado,cozido,guisado,refogado,ensopado,batido,folhado,picado,grelhado,estufado,salteado'.split(','))

// is this word the participle of a verb we know? - 'fechadas' -> 'fechado'
export const getParticiple = function (str, world) {
  const { participles } = world.model.two
  const adj = world.methods.two.transform.adjective
  const found = [str, adj.fromFemale(str), adj.toSingular(str), adj.fromFemalePlural(str)].find((s) => participles.hasOwnProperty(s))
  if (!found) {
    return null
  }
  // 'fechadas' -> Adjective, FemaleAdjective, PluralAdjective
  const tags = ['Adjective']
  if (found !== str) {
    tags.push(/as?$/.test(str) ? 'FemaleAdjective' : 'MaleAdjective')
    tags.push(str.endsWith('s') ? 'PluralAdjective' : 'SingularAdjective')
  }
  return tags
}

// which verb is the word describing a state after? - 'está [fechada]', 'parece muito [cansado]'
const stateVerb = function (terms, i) {
  let n = i - 1
  // 'é muito cara'
  while (n > 0 && terms[n].tags.has('Adverb')) {
    n -= 1
  }
  const verb = terms[n]
  const next = terms[i + 1]
  if (verb.tags.has('Copula')) {
    const str = verb.normal
    // every form of 'estar', and of 'ser' in a tense that describes
    if (str.startsWith('est')) {
      return 'estar'
    }
    // 'é usado por todos' is a passive
    const isPassive = next && next.normal === 'por'
    return serState.has(str) && !isPassive ? 'ser' : null
  }
  return verb.tags.has('Verb') && linking.test(verb.normal) ? 'linking' : null
}

const copulaAdjective = function (view) {
  const world = view.world
  const setTag = world.methods.one.setTag
  const forms = world.model.two.adjForms
  view.docs.forEach((terms) => {
    for (let i = 1; i < terms.length; i += 1) {
      const term = terms[i]
      const tags = term.tags
      if (tags.has('Adjective') || /\p{Lu}/u.test(term.text)) {
        continue
      }
      let n = i - 1
      // 'é muito cara'
      while (n > 0 && terms[n].tags.has('Adverb')) {
        n -= 1
      }
      if (terms[n].tags.has('Copula') && forms.hasOwnProperty(term.normal)) {
        term.tags.clear()
        setTag([term], forms[term.normal], world, false, 'copula-adjective')
        continue
      }
      // a participle is an adjective here too - 'está fechada', 'é parecida', 'ficou cansado'
      // .. whether we have it as a verb, or as a noun - 'partido', 'fechada'
      const isCandidate = tags.has('PastParticiple') || (tags.has('Noun') && !tags.has('Pronoun') && !tags.has('ProperNoun'))
      if (!isCandidate || tags.has('Copula')) {
        // 'está seco', 'é limpo' - a verb-form in '-o' can not follow 'ser', but an adjective can
        if (terms[n].tags.has('Copula') && tags.has('FirstPerson') && tags.has('PresentTense') && term.normal.endsWith('o')) {
          term.tags.clear()
          setTag([term], ['Adjective', 'MaleAdjective'], world, false, 'copula-verb-form')
        }
        continue
      }
      const adjTags = getParticiple(term.normal, world)
      if (!adjTags) {
        continue
      }
      // 'a sobremesa é gelado de morango' - a noun that we know, and what it is made of
      const isMadeOf = dishes.has(term.normal) && terms[i + 1] && (terms[i + 1].implicit || terms[i + 1].normal) === 'de' && !/[,;:.!?]/.test(term.post)
      if (isMadeOf && stateVerb(terms, i) === 'ser') {
        continue
      }
      if (stateVerb(terms, i)) {
        term.tags.clear()
        setTag([term], adjTags, world, false, 'copula-participle')
      } else if (terms[n].tags.has('Copula') && !tags.has('Verb')) {
        // 'foi construída', 'serão vendidas' - a passive, in a form that the lexicon does not have
        term.tags.clear()
        setTag([term], ['Verb', 'PastParticiple'], world, false, 'passive-participle')
      }
    }
  })
}
export default copulaAdjective
