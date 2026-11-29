import test from 'tape'
import nlp from '../_lib.js'
import { checkSpec } from 'compromise/shared'
nlp.plugin(checkSpec)
const here = '[hmm/tagger] '

// one sentence per line, with one base tag for each term
// - every verb is Vb (auxiliaries, infinitives, participles and gerunds too), and a pronoun is a Noun
// - contractions are two terms: 'do' (de + o) is {Prep,Det}, and so are 'na', 'ao', 'à', 'pelo', 'num', 'neste'
//   - 'dele', 'dela' (de + ele) are {Prep,Noun}
// - a hyphenated clitic is its own term: 'levanta-se' is {Vb,Noun}
// - possessives are Poss, after their article: 'a minha mãe' is {Det,Poss,Noun}
// - 'este', 'esse', 'aquele', 'todo' and 'muito' before a noun are Det - 'muito' before an adjective is Adv
// - 'não' and 'nunca' are Negative, and 'ninguém' is a Noun
// - 'hoje', 'ontem', 'amanhã', weekdays and months are Date
const spec = `
`

test('tagger:', function (t) {
  nlp.assertSpec(t, spec, here)
  t.end()
})
