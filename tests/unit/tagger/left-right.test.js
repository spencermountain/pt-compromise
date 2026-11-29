import test from 'tape'
import nlp from '../../_lib.js'
import { compile } from '../../../src/02-two/leftRight/_lib.js'
const here = '[left-right] '
nlp.verbose(false)

// rules for one word - ./src/02-two/leftRight/by-word.js
test('by-word:', function (t) {
  const arr = [
    ['se eu fosse rico', '^#Conjunction eu'],
    ['ele se lavou', 'ele #Reflexive'],
    ['o quarto é grande', 'o #Noun é'],
    ['os quartos são grandes', 'os #Plural'],
  ]
  arr.forEach(function (a) {
    const [str, match] = a
    t.equal(nlp(str).has(match), true, here + `'${str}' has ${match}`)
  })
  t.end()
})

test('by-word, more:', function (t) {
  const arr = [
    ['de novo', 'de #Adverb'],
    ['um carro novo', 'carro #Adjective'],
    ['de repente choveu', 'de #Adverb'],
    ['em geral é bom', 'em #Adverb'],
    ['apesar de tudo', '^#Preposition de'],
    ['apesar da chuva', '^#Preposition'],
    ['a fim de ajudar', '^#Preposition fim'],
    ['segundo ele', '^#Preposition #Pronoun'],
    ['o meio do caminho', 'o #Noun'],
    ['meio cansado', '^#Adverb'],
    ['eu como pão', 'eu #Verb'],
    ['como você está', '^#Conjunction'],
    ['ele se para', 'se #Verb'],
    ['não para de chover', 'não #Verb'],
  ]
  arr.forEach(function (a) {
    const [str, match] = a
    t.equal(nlp(str).has(match), true, here + `'${str}' has ${match}`)
  })
  t.end()
})

// each of these fails without its rule
test('proven rules:', function (t) {
  const arr = [
    ['a saída está ali', 'está #Adverb'],
    ['não sei o porquê', 'o #Noun'],
  ]
  arr.forEach(function (a) {
    const [str, match] = a
    t.equal(nlp(str).has(match), true, here + `'${str}' has ${match}`)
  })
  t.end()
})

// rules for a tag - ./src/02-two/leftRight/by-tag.js
test('by-tag:', function (t) {
  const arr = [
    ['cantar é bom', '^#Noun é'],
    ['o jantar está pronto', 'o #Noun está'],
    ['gosto do jantar', '#Noun$'],
    ['quero cantar', 'quero #Infinitive'],
  ]
  arr.forEach(function (a) {
    const [str, match] = a
    t.equal(nlp(str).has(match), true, here + `'${str}' has ${match}`)
  })
  t.end()
})

test('a broken rule throws:', function (t) {
  const rule = compile({ 'foo|bar': ['^o _ (b|#Noun)$ -> #Adverb | !#Adjective'] }).bar[0]
  t.deepEqual(rule.actions, [{ tag: 'Adverb' }, { unTag: 'Adjective' }], here + 'actions')
  t.equal(rule.start, 1, here + 'start')
  t.equal(rule.end, 1, here + 'end')
  t.throws(() => compile({ foo: ['a _ #Adverb'] }), here + 'no arrow')
  t.throws(() => compile({ foo: ['a b _ -> #Adverb'] }), here + 'two words before')
  t.throws(() => compile({ foo: ['a -> #Adverb'] }), here + 'no target')
  t.throws(() => compile({ foo: ['a _ -> Adverb'] }), here + 'no hash')
  t.end()
})

test('quickSplit:', function (t) {
  const split = str => {
    const doc = nlp(str)
    return doc.methods.two.quickSplit(doc.docs)
  }
  t.equal(split('eu venho, se puder').length, 2, here + 'two clauses')
  // a list of adjectives is one clause
  t.equal(split('uma casa grande, velha').length, 1, here + 'adjectives')
  t.end()
})
