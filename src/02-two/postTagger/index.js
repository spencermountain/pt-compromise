import matches from './sweep.js'
import tagArticles from './article-clitic.js'
import config from './article-clitic-pt.js'
import copulaAdjective from './copula-adjective.js'
import tagNumbers from './numbers.js'
import tagDemonstratives from './demonstratives.js'
import tagQuestions from './questions.js'
import tagExpressions from './expressions.js'
import homographVerb from './homograph-verb.js'
import contextRules from './context.js'
import tagQuantifiers from './quantifiers.js'
import relativeQue from './relatives.js'

// 'a' is an article, a pronoun, and a preposition too
// 'escrevi a ela', 'obrigado a todos'
const aPronoun = new Set('ele,ela,eles,elas,mim,ti,si,nós,vós,você,vocês,todos,todas,ninguém,alguém,isso,isto,aquilo,quem'.split(','))
// 'fui a pé', 'cheguei a tempo', 'daqui a pouco'
const aNoun = new Set('pé,tempo,pouco,cavalo,respeito,sério,bordo,caminho,favor,propósito,princípio'.split(','))
// 'chego a casa', 'voltou a casa' - home has no article, after a verb of motion
const motion = /^(cheg|volt|regress|retorn|vou$|vais$|vai$|vamos$|vão$|ia$|ias$|íamos$|iam$|fui$|foste$|foi$|fomos$|foram$|ir$|irei$|irá$|iremos$|irão$|venho$|vens$|vem$|vêm$|vinha|vim$|veio$|vieram$|vir$|virá|lev[aeo]|traz|troux)/
// 'a bom preço', 'a duras penas', 'a lápis' - this word can not follow the article 'a'
const feminineO = /(ão|^(foto|moto|tribo|libido))$/
const notAfterA = function (term, world) {
  const tags = term.tags
  if (!(tags.has('Noun') || tags.has('Adjective')) || tags.has('Pronoun') || tags.has('ProperNoun') || /\p{Lu}/u.test(term.text)) {
    return false
  }
  // 'ela a conto' is a verb
  if (world.model.two.verbForms.hasOwnProperty(term.normal)) {
    return false
  }
  const str = term.normal
  // 'a bom preço'
  if (tags.has('Adjective') && !/a$/.test(str) && world.methods.two.transform.adjective.toFemale(str) !== str) {
    return true
  }
  return (/o$/.test(str) && !feminineO.test(str)) || (/[aeo]s$/.test(str) && str.length > 3)
}
const prepositionA = function (view) {
  const world = view.world
  view.docs.forEach((terms) => {
    terms.forEach((term, i) => {
      const prev = terms[i - 1] || { tags: new Set(), post: '' }
      const next = terms[i + 1]
      // 'vejo-a' is a pronoun
      if (term.normal !== 'a' || !term.tags.has('Determiner') || !next || /-/.test(prev.post)) {
        return
      }
      // 'começou a chover', 'vou a Lisboa', 'dei o livro a Maria'
      const isPrep = ['Infinitive', 'City'].some((tag) => next.tags.has(tag)) || (prev.tags.has('Noun') && !prev.tags.has('Pronoun') && next.tags.has('Person'))
      const isHome = next.normal === 'casa' && prev.tags.has('Verb') && motion.test(prev.normal) && !/[,;:]/.test(prev.post)
      if (isPrep || isHome || aPronoun.has(next.normal) || aNoun.has(next.normal) || prev.implicit === 'aqui' || notAfterA(next, world)) {
        term.tags.clear()
        world.methods.one.setTag([term], 'Preposition', world, false, 'a-preposition')
      }
    })
  })
}

// 'a senhora' and 'o senhor' are a polite 'you' - but 'a senhora idosa', 'o senhor que chegou' are a lady, and a man
const formal = new Set('senhor,senhora,senhores,senhoras'.split(','))
const told = ['PastTense', 'Imperfect', 'Pluperfect']
const formalPronoun = function (view) {
  const world = view.world
  const setTag = world.methods.one.setTag
  view.docs.forEach((terms) => {
    terms.forEach((term, i) => {
      const art = terms[i - 1]
      const next = terms[i + 1]
      if (!formal.has(term.normal) || !term.tags.has('Pronoun') || !art || !art.tags.has('Pronoun') || /[,;:.!?]/.test(term.post) || !next) {
        return
      }
      // 'A senhora pediu ajuda.' tells of her - 'A senhora quer café?' and 'A senhora pode entrar' speak to her
      const last = terms[terms.length - 1]
      const isTold = !/\?/.test(last.post) && told.some((tag) => next.tags.has(tag)) && !next.tags.has('Subjunctive')
      if (isTold || next.tags.has('Adjective') || next.normal === 'que' || (next.implicit || next.normal) === 'de') {
        art.tags.clear()
        setTag([art], 'Determiner', world, false, 'formal-noun')
        term.tags.clear()
        setTag([term], /s$/.test(term.normal) ? ['Noun', 'Plural'] : 'Noun', world, false, 'formal-noun')
      }
    })
  })
}

// 'guarda-a', 'conta-me', 'limpa-se' - a word that an object-pronoun hangs from is a verb
const hanging = new Set('o,a,os,as,me,te,se,nos,vos,lhe,lhes,lo,la,los,las'.split(','))
const hyphenVerb = function (view) {
  const world = view.world
  const setTag = world.methods.one.setTag
  const { verbForms } = world.model.two
  view.docs.forEach((terms) => {
    terms.forEach((term, i) => {
      const next = terms[i + 1]
      const tags = term.tags
      if (!next || !/^-$/.test(term.post || '') || !hanging.has(next.normal) || tags.has('Verb')) {
        return
      }
      // 'guarda-chuva', 'sexta-feira' are not, and 'Maria-a' is a name
      const isWord = (tags.has('Noun') || tags.has('Adjective')) && !tags.has('Pronoun') && !tags.has('ProperNoun')
      if (isWord && (i === 0 || !/\p{Lu}/u.test(term.text)) && verbForms.hasOwnProperty(term.normal)) {
        term.tags.clear()
        setTag([term], ['Verb'].concat(verbForms[term.normal]), world, false, 'hyphen-verb')
      }
    })
  })
}

// 'se' is 'if', and not the reflexive pronoun - 'Se chover, fico', 'não sei se o João vem'
const afterIf = ['Determiner', 'Possessive', 'ProperNoun', 'Negative']
const conditionalSe = function (view) {
  const world = view.world
  const setTag = world.methods.one.setTag
  view.docs.forEach((terms) => {
    const last = terms[terms.length - 1]
    terms.forEach((term, i) => {
      if (term.normal !== 'se' || /-$/.test((terms[i - 1] || {}).post || '')) {
        return
      }
      // 'if' was chosen already - it is not reflexive
      if (term.tags.has('Conjunction')) {
        term.tags.delete('Reflexive')
        return
      }
      const next = terms[i + 1]
      if (!term.tags.has('Pronoun') || !next || /[,;:.!?]/.test(term.post)) {
        return
      }
      // a reflexive pronoun does not begin a sentence - but 'Se cuida!' is said
      const isFirst = i === 0 && terms.length > 2 && !(terms.length < 4 && /!/.test(last.post))
      if (isFirst || afterIf.some((tag) => next.tags.has(tag))) {
        term.tags.clear()
        setTag([term], 'Conjunction', world, false, 'se-if')
      }
    })
  })
}

// 'o outro quarto', 'o meu quarto' are a room, and not the fourth one - but 'o quarto andar'
const rooms = new Set('quarto,quartos'.split(','))
const otherRoom = function (view) {
  const world = view.world
  view.docs.forEach((terms) => {
    terms.forEach((term, i) => {
      const prev = terms[i - 1]
      const next = /[,;:.!?]/.test(term.post) ? null : terms[i + 1]
      if (!rooms.has(term.normal) || !term.tags.has('Ordinal') || !prev || /[,;:.!?]/.test(prev.post)) {
        return
      }
      const isDescribed = prev.tags.has('Adjective') || prev.tags.has('Possessive')
      if (isDescribed && !(next && (next.tags.has('Noun') || next.tags.has('Adjective')))) {
        term.tags.clear()
        world.methods.one.setTag([term], term.normal.endsWith('s') ? ['Noun', 'Plural'] : 'Noun', world, false, 'other-room')
      }
    })
  })
}

// 'cantar é bom' is a noun - but 'o relógio que queres comprar é caro' is the verb of 'queres'
const infinitiveObject = function (view) {
  const world = view.world
  const lexicon = world.model.one.lexicon
  view.docs.forEach((terms) => {
    terms.forEach((term, i) => {
      const prev = terms[i - 1]
      if (!prev || !term.tags.has('Noun') || lexicon[term.normal] !== 'Infinitive' || /[,;:.!?]/.test(prev.post)) {
        return
      }
      const isFinite = prev.tags.has('Verb') && !['Infinitive', 'Gerund', 'PastParticiple', 'Copula'].some((tag) => prev.tags.has(tag))
      if (isFinite) {
        term.tags.clear()
        world.methods.one.setTag([term], ['Verb', 'Infinitive'], world, false, 'verb-infinitive')
      }
    })
  })
}

// 'um' is a pronoun too - 'cada um sabe', 'qualquer uma serve', 'uns cantam, outros dançam'
const eachOne = new Set('cada,qualquer'.split(','))
const ones = new Set('um,uma,uns,umas'.split(','))
const others = new Set('outro,outra,outros,outras'.split(','))
const pronounUm = function (view) {
  const world = view.world
  view.docs.forEach((terms) => {
    terms.forEach((term, i) => {
      if (!ones.has(term.normal) || !term.tags.has('Determiner')) {
        return
      }
      const prev = terms[i - 1]
      const next = terms[i + 1]
      const isEach = prev && eachOne.has(prev.normal) && !/[,;:.!?]/.test(prev.post)
      // 'um corre, outro anda' - a verb that is not a noun too, and the other one later
      const isPair = (!prev || /[,;:]/.test(prev.post)) && next && next.tags.has('Verb') && terms.slice(i + 2).some((t) => others.has(t.normal))
      if (isEach || isPair) {
        term.tags.clear()
        world.methods.one.setTag([term], 'Pronoun', world, false, 'um-pronoun')
      }
    })
  })
}

// a noun that ends in '-s' is a plural - but not 'lápis', 'ônibus', 'país'
const nounNumber = function (view) {
  const world = view.world
  const { isSingular } = world.methods.two.transform.noun
  view.docs.forEach((terms) => {
    terms.forEach((term) => {
      const tags = term.tags
      if (tags.has('Noun') && !['Plural', 'Singular', 'Pronoun', 'ProperNoun', 'Possessive'].some((tag) => tags.has(tag)) && !isSingular(term.normal)) {
        world.methods.one.setTag([term], 'Plural', world, false, 'plural-s')
      }
    })
  })
}

const postTagger = function (view) {
  // 'um milhão', 'trinta e uma' - before these words are taken for articles
  tagNumbers(view)
  // 'a senhora idosa', before its article is looked at
  formalPronoun(view)
  prepositionA(view)
  // 'Se chover', 'guarda-a', 'o outro quarto' - before the articles, and the verbs, are chosen
  conditionalSe(view)
  hyphenVerb(view)
  otherRoom(view)
  nounNumber(view)
  // 'cada um', before it is taken for an article
  pronounUm(view)
  // 'a conta' or 'ela a conta'
  tagArticles(view, config)
  // 'é cara'
  copulaAdjective(view)
  // 'eu trabalho', 'o cliente espera', 'Acordo às sete'
  homographVerb(view)
  // 'castelo de areia', 'chegou atrasado', 'fala inglês', 'fala alto'
  contextRules(view)
  matches(view)
  // 'este livro', after its noun is found
  tagDemonstratives(view)
  // 'muito vinho', 'todos sabem'
  tagQuantifiers(view)
  // 'Como ..?', 'Que ..?'
  tagQuestions(view)
  // 'Obrigado!', 'Bom dia'
  tagExpressions(view)
  // 'queres comprar', where the infinitive was taken for a noun
  infinitiveObject(view)
  // 'se' is not reflexive, where it is 'if'
  conditionalSe(view)
  // 'o livro que comprei', after everything that looks for a conjunction
  relativeQue(view)
  return view
}
export default postTagger
