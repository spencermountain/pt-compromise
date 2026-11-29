// helpers shared by the context rules in this folder
export const getStr = (term) => term.implicit || term.normal
export const has = (term, tag) => Boolean(term) && term.tags.has(tag)
export const hasAny = (term, tags) => Boolean(term) && tags.some((tag) => term.tags.has(tag))
// a clause ends at punctuation
export const hasPunct = (term) => /[,;:.!?]/.test(term.post || '')
export const isLower = (term) => !/\p{Lu}/u.test(term.text)
// 'falar', 'falando', 'falado' are not the verb of a clause
const nonFinite = ['Infinitive', 'Gerund', 'PastParticiple']
export const isFinite = (term) => has(term, 'Verb') && !hasAny(term, nonFinite)
// a noun that is not a pronoun
export const isNoun = (term) => has(term, 'Noun') && !has(term, 'Pronoun')
// words that begin a new clause - 'ela compra pão [quando] pode'
const clauseWords = new Set('que,se,quando,porque,pois,onde,como,enquanto,embora,e,mas,ou'.split(','))
export const isClauseWord = (term) => clauseWords.has(getStr(term))

// is there a finite verb in the same clause as this term - other than itself?
export const hasOtherVerb = function (terms, i) {
  for (let n = i - 1; n >= 0 && !hasPunct(terms[n]) && !isClauseWord(terms[n]); n -= 1) {
    if (isFinite(terms[n])) {
      return true
    }
  }
  if (hasPunct(terms[i])) {
    return false
  }
  for (let n = i + 1; n < terms.length && !isClauseWord(terms[n]); n += 1) {
    if (isFinite(terms[n])) {
      return true
    }
    if (hasPunct(terms[n])) {
      break
    }
  }
  return false
}

export const retagger = function (world) {
  const setTag = world.methods.one.setTag
  return function (term, tags, reason) {
    term.tags.clear()
    setTag([term], tags, world, false, reason)
  }
}
