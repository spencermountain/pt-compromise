import { getStr, has, hasAny, hasPunct, isLower, isFinite, isNoun, isClauseWord, hasOtherVerb, retagger } from './_lib.js'

// many verb-forms are also a noun, or an adjective - 'trabalho', 'compra', 'conta', 'limpa', 'dura'
// the lexicon keeps the noun, and model.two.verbForms remembers the verb.
// this is where the sentence chooses the verb:
//  1. after a subject-pronoun      - 'eu [trabalho] num banco', 'ela não [conta] o dinheiro'
//  2. after a subject noun-phrase  - 'o cliente [espera] uma resposta', 'a carne [cozinha] devagar'
//  3. leading a sentence           - '[Acordo] às sete.', '[Espera] um momento.', 'Não [gosto] de café.'
// ('eu a [conto]', after an object-pronoun, is in ./article-clitic.js)

// each subject-pronoun, and the person of its verb
const subjects = {
  eu: 'FirstPerson',
  tu: 'SecondPerson',
  ele: 'ThirdPerson',
  ela: 'ThirdPerson',
  você: 'ThirdPerson',
  nós: 'FirstPersonPlural',
  vós: 'SecondPersonPlural',
  eles: 'ThirdPersonPlural',
  elas: 'ThirdPersonPlural',
  vocês: 'ThirdPersonPlural'
}
const persons = ['FirstPerson', 'SecondPerson', 'ThirdPerson', 'FirstPersonPlural', 'SecondPersonPlural', 'ThirdPersonPlural']
// a form shared between persons has no person-tag - 'falava'
const agrees = (tags, person) => !tags.some((tag) => persons.includes(tag)) || tags.includes(person)

// words that sit between a subject and its verb - 'ela já não se [lembra]'
const clitics = new Set('me,te,se,nos,vos,lhe,lhes,o,a,os,as'.split(','))
const between = new Set('já,também,sempre,ainda,só,quase,nunca,jamais'.split(','))
const isBetween = (term) => has(term, 'Negative') || between.has(term.normal) || (clitics.has(term.normal) && has(term, 'Pronoun'))
// words that may lead a sentence, before its verb - 'E hoje não [trabalho]'
const leads = new Set('e,mas,então'.split(','))
const isLead = (term) => hasAny(term, ['Negative', 'Adverb', 'Date', 'QuestionWord']) || leads.has(term.normal)
// words that begin a clause, with its own verb - 'Se [juntas] muita farinha', 'a empresa onde [trabalho]'
const subordinators = new Set('se,quando,onde,porque,enquanto,como,embora,caso'.split(','))
const relatives = new Set('onde,que,quem,quando,se,porque,enquanto'.split(','))
// .. and the ones that join two verbs with one subject - 'tem noventa anos e ainda [cozinha]'
const joins = new Set('e,mas,ou'.split(','))

// tags of the words of a noun-phrase - 'o meu velho amigo', 'as duas casas', 'quanto tempo'
const phrase = ['Determiner', 'Possessive', 'Adjective', 'Value', 'QuestionWord']
// .. and the ones that say it is one - a bare 'conta' is not a subject
const phraseStart = ['Determiner', 'Possessive', 'QuestionWord', 'ProperNoun']
// what follows a verb - its object, an adverb, a preposition
const afterVerb = ['Determiner', 'Possessive', 'Preposition', 'Adverb', 'Value', 'Pronoun']

// 1. is there a subject-pronoun before this word, that its verb-form agrees with?
const afterPronoun = function (terms, i, verb) {
  let n = i - 1
  while (n > 0 && !hasPunct(terms[n]) && isBetween(terms[n])) {
    n -= 1
  }
  const subj = terms[n]
  if (!subj || n === i || hasPunct(subj) || !has(subj, 'Pronoun') || !subjects.hasOwnProperty(getStr(subj))) {
    return false
  }
  // 'dela' is 'de' + 'ela' - 'a casa dela conta'
  if (has(terms[n - 1], 'Preposition') && !hasPunct(terms[n - 1])) {
    return false
  }
  return agrees(verb, subjects[getStr(subj)])
}

// 2. is there a whole noun-phrase before this word, that begins its clause?
const afterPhrase = function (terms, i, verb, allowPrep) {
  let crossed = false
  // 'a casa dela [conta] muito' - 'dela' is 'de' + 'ela'
  if (has(terms[i - 1], 'Pronoun') && terms[i - 2] && terms[i - 2].implicit === 'de' && !hasPunct(terms[i - 1])) {
    i -= 2
  }
  const prev = terms[i - 1]
  // 'a conta', 'a minha conta' are nouns
  if (!prev || hasPunct(prev) || !(isNoun(prev) || (has(prev, 'Adjective') && isNoun(terms[i - 2])))) {
    return false
  }
  let head = null
  let isPhrase = false
  let n = i - 1
  for (; n >= 0 && !hasPunct(terms[n]); n -= 1) {
    const term = terms[n]
    if (isClauseWord(term) || (isLead(term) && !has(term, 'QuestionWord'))) {
      break
    }
    if (has(term, 'Preposition') && allowPrep && n > 0 && head) {
      // 'o comboio para o Porto [parte] da estação' - the subject is the noun before the preposition
      head = null
      isPhrase = false
      crossed = true
      continue
    }
    if (!isNoun(term) && !hasAny(term, phrase)) {
      // 'a casa de banho limpa', 'vejo o cliente'
      return false
    }
    head = head || (isNoun(term) ? term : null)
    isPhrase = isPhrase || hasAny(term, phraseStart)
  }
  if (!head || !isPhrase) {
    return false
  }
  // .. and it must lead its sentence - 'no comboio para o Porto parte da carga..'
  if (crossed && n >= 0) {
    return false
  }
  return agrees(verb, has(head, 'Plural') ? 'ThirdPersonPlural' : 'ThirdPerson')
}

// 'Para ela [conta] muito', 'Com eles [trabalho] melhor' - the phrase leads its clause, and is not the subject
const afterPrepPhrase = function (terms, i) {
  const pron = terms[i - 1]
  const prep = terms[i - 2]
  const next = terms[i + 1]
  if (!has(pron, 'Pronoun') || !has(prep, 'Preposition') || hasPunct(pron) || hasPunct(prep) || hasPunct(terms[i])) {
    return false
  }
  // 'a casa dela conta', 'um amigo de ele'
  if (getStr(prep) === 'de' || (i > 2 && !hasPunct(terms[i - 3]) && !isClauseWord(terms[i - 3]))) {
    return false
  }
  // 'com eles trabalho melhor'
  return hasAny(next, afterVerb) || (has(next, 'Adjective') && (hasPunct(next) || !terms[i + 2]))
}

// 3. does this word lead its sentence, with no subject?
const isLeading = function (terms, i, verb, isKnown) {
  let start = 0
  // 'Quando chego a casa, [tiro] os sapatos' - the clause after a comma, in a sentence that began with 'quando', 'se' ..
  let comma = i - 1
  while (comma >= 0 && !hasPunct(terms[comma])) {
    comma -= 1
  }
  if (comma > 0 && /,$/.test(terms[comma].post.trim()) && subordinators.has(terms[0].normal) && terms.slice(0, comma + 1).some((t) => isFinite(t))) {
    start = comma + 1
  } else if (subordinators.has(terms[0].normal) && !hasPunct(terms[0])) {
    // 'Se [juntas] muita farinha, ..'
    start = 1
  }
  for (let n = start; n < i; n += 1) {
    if (!isLead(terms[n]) || hasPunct(terms[n])) {
      return false
    }
  }
  const next = terms[i + 1]
  if (!next || hasPunct(terms[i])) {
    return false
  }
  // 'Compra pão e leite', 'Traz água, por favor' - a list, or a request, of a noun that we know
  // (but 'Trabalho escravo', 'Visita guiada' are a noun and its adjective)
  if (isNoun(next) && has(terms[i], 'Noun') && !verb.includes('FirstPerson')) {
    const after = terms[i + 2]
    const isList = after && (/,/.test(next.post) || (has(after, 'Conjunction') && /^(e|ou)$/.test(after.normal) && isNoun(terms[i + 3])))
    return Boolean(isList) && isKnown(next) && !terms.some((t, n) => n !== i && isFinite(t))
  }
  if (!hasAny(next, afterVerb)) {
    return false
  }
  // 'Gosto de café' - but 'Parte da cidade', 'Conta de luz' are nouns
  if (getStr(next) === 'de') {
    return verb.includes('FirstPerson') || verb.includes('SecondPerson')
  }
  return true
}

// 'o carro que comprei [gasta] muito' - the verb of the sentence, after the verb of a relative clause
const afterRelative = function (terms, i, verb) {
  const prev = terms[i - 1]
  const next = hasPunct(terms[i]) ? null : terms[i + 1]
  if (!isFinite(prev) || hasPunct(prev) || !(agrees(verb, 'ThirdPerson') || agrees(verb, 'ThirdPersonPlural'))) {
    return false
  }
  // the relative word, and the noun that it follows
  let n = i - 2
  while (n > 0 && !hasPunct(terms[n]) && !relatives.has(terms[n].normal)) {
    n -= 1
  }
  if (n < 1 || !relatives.has(terms[n].normal) || !(isNoun(terms[n - 1]) || has(terms[n - 1], 'Adjective'))) {
    return false
  }
  // .. and nothing else is the verb
  if (terms.slice(i + 1).some((t) => isFinite(t)) || terms.slice(0, n).some((t) => isFinite(t))) {
    return false
  }
  return !next || hasAny(next, afterVerb)
}

// 'tem noventa anos e ainda [cozinha] sozinha' - a second verb, for the same subject
const afterJoin = function (terms, i, verb) {
  let n = i - 1
  let hasAdverb = false
  while (n > 0 && !hasPunct(terms[n]) && (between.has(terms[n].normal) || has(terms[n], 'Negative'))) {
    hasAdverb = true
    n -= 1
  }
  if (n <= 0 || !joins.has(terms[n].normal) || hasPunct(terms[n]) || !has(terms[n], 'Conjunction')) {
    return false
  }
  // the first verb, and its person
  const first = terms.slice(0, n).reverse().find((t) => isFinite(t))
  if (!first) {
    return false
  }
  const person = persons.find((tag) => first.tags.has(tag))
  if (person && !agrees(verb, person)) {
    return false
  }
  const next = hasPunct(terms[i]) ? null : terms[i + 1]
  if (hasAny(next, ['Determiner', 'Possessive', 'Adverb', 'Value']) || (has(next, 'Preposition') && getStr(next) !== 'de')) {
    return true
  }
  // 'e ainda cozinha sozinha', 'mas já não trabalha'
  return hasAdverb && (!next || (has(next, 'Adjective') && (hasPunct(next) || !terms[i + 2])))
}

const homographVerb = function (view) {
  const world = view.world
  const retag = retagger(world)
  const { verbForms, adjForms } = world.model.two
  const lexicon = world.model.one.lexicon
  // a noun in the lexicon, that is not an adjective too - 'pão', but not the 'corrente' of 'conta corrente'
  const isKnown = (term) => isLower(term) && /^(Noun|Plural)$/.test(lexicon[term.normal]) && !adjForms.hasOwnProperty(term.normal)
  view.docs.forEach((terms) => {
    terms.forEach((term, i) => {
      // a word that we know as a noun, or an adjective, and as a finite verb
      if (has(term, 'Verb') || !hasAny(term, ['Noun', 'Adjective']) || hasAny(term, ['Pronoun', 'ProperNoun', 'Value'])) {
        return
      }
      // (a word like 'constructor' is on every object)
      const verb = verbForms.hasOwnProperty(term.normal) ? verbForms[term.normal] : null
      if (!verb || ['Infinitive', 'Gerund', 'PastParticiple', 'Copula'].some((tag) => verb.includes(tag))) {
        return
      }
      if (i > 0 && !isLower(term)) {
        return
      }
      const prev = terms[i - 1]
      const next = hasPunct(term) ? null : terms[i + 1]
      // 'a conta', 'de trabalho' are nouns - and so is 'ele nada sabe'
      if (prev && !hasPunct(prev) && hasAny(prev, ['Determiner', 'Possessive', 'Preposition'])) {
        return
      }
      // 'a empresa onde [trabalho] vai abrir', 'Quando [trabalho], não ouço música' - a clause wants its verb
      // .. but 'Que conta é esta?' asks, and 'vende-se casa' is the pronoun
      const isQuestion = /\?/.test(terms[terms.length - 1].post || '')
      const isIf = prev && (prev.normal !== 'se' || has(prev, 'Conjunction'))
      const opens = prev && !hasPunct(prev) && relatives.has(prev.normal) && isIf && (i > 1 || (subordinators.has(prev.normal) && !isQuestion))
      if (opens && !has(next, 'Copula') && (!next || isFinite(next)) && !has(term, 'Adjective')) {
        retag(term, ['Verb'].concat(verb), 'homograph-verb')
        return
      }
      if (afterRelative(terms, i, verb)) {
        retag(term, ['Verb'].concat(verb), 'homograph-verb')
        return
      }
      if (isFinite(next) || hasOtherVerb(terms, i)) {
        return
      }
      // an adjective stays, without an object after it - 'a água limpa', but 'ela limpa a casa'
      // .. and so does a noun that is an adjective too - 'a casa vizinha'
      const isAdjective = has(term, 'Adjective') || (adjForms.hasOwnProperty(term.normal) && isNoun(prev))
      if (isAdjective && !hasAny(next, ['Determiner', 'Possessive', 'Value', 'Pronoun'])) {
        // .. or after a pronoun, which an adjective does not follow - 'ela limpa bem'
        let isVerb = has(next, 'Adverb') && afterPronoun(terms, i, verb)
        // 'o jogo [dura] pouco', '[Vivo] perto de Lisboa' - but 'Duro de roer', 'a casa limpa de..'
        const isAfter = hasAny(next, ['Adverb', 'Preposition']) && getStr(next) !== 'de'
        const noVerb = !terms.some((t, n) => n !== i && isFinite(t))
        isVerb = isVerb || (isAfter && noVerb && (afterPhrase(terms, i, verb) || isLeading(terms, i, verb, isKnown)))
        if (isVerb) {
          retag(term, ['Verb'].concat(verb), 'homograph-verb')
        }
        return
      }
      // 'o comboio para o Porto [parte] da estação'
      const afterLong = next && hasAny(next, afterVerb) && !terms.some((t, n) => n !== i && isFinite(t)) && afterPhrase(terms, i, verb, true)
      if (afterPronoun(terms, i, verb) || afterPhrase(terms, i, verb) || isLeading(terms, i, verb, isKnown) || afterPrepPhrase(terms, i) || afterJoin(terms, i, verb) || afterLong) {
        retag(term, ['Verb'].concat(verb), 'homograph-verb')
      }
    })
  })
}
export default homographVerb
