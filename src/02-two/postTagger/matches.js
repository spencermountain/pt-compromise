// these are run in order - each list is one sweep of the document, and a function is one step.
// all the rules in a list look at the same tags, so a rule that needs the result of another one goes in a later list.
// ('oitenta e três', 'um milhão' and 'menos noventa' are done in ./numbers.js)

// rules for one word, by the word or tag on either side of it - 'cantar é bom', 'o jantar', 'se eu fosse', 'o quarto' are in ../leftRight
const leftRight = function (doc) {
  const { methods, model } = doc.world
  // each clause, between the commas
  const clauses = methods.two.quickSplit(doc.docs)
  methods.two.leftRight(clauses, model.two.leftRight, doc.world)
}

// ==determiner + conjugated-verb is usually a noun==
// 'uma fala', 'esse bolo', 'a melhor aluna'
// .. but not after a pronoun - 'cada um sabe', 'uns cantam, outros dançam' (in ./index.js)
const detVerbNoun = function (doc) {
  doc.match('(um|uma|uns|umas|este|esta|estes|estas|esse|essa|esses|essas|aquele|aquela|aqueles|aquelas|meu|minha|teu|tua|seu|sua|nosso|nossa) #Adjective? #Verb')
    .filter((m) => !m.has('^(um|uma|uns|umas)') || !m.has('^#Pronoun'))
    .match('#Verb$')
    .ifNo('(#Copula|#Auxiliary)')
    .tag('Noun', 'det-verb-noun')
}

const ter = '(tenho|tens|tem|temos|tendes|têm)'
const tinha = '(tinha|tinhas|tínhamos|tínheis|tinham|havia|havias|havíamos|havíeis|haviam)'
const terOther = '(terei|terás|terá|teremos|tereis|terão|teria|terias|teríamos|teríeis|teriam|tenha|tenhas|tenhamos|tenham|tivesse|tivesses|tivéssemos|tivessem|tiver|tiveres|tivermos|tiverem)'

export default [
  leftRight,
  [
    // a o => to the
    // .. but not the pronoun of 'cortou-a ao meio'
    { match: '[(a && !#Pronoun)] (o|a|os|as|um|uma|uns|umas|el)', group: 0, tag: 'Preposition', reason: 'to-the' },
    // Que chato!
    { match: '^que #Adjective', tag: 'Expression', reason: 'how-nice' },
    // according to
    { match: '^[segundo] #Noun', group: 0, tag: 'Preposition', reason: 'segundo-salles' },
  ],
  // 'uma fala', 'esse bolo' ('a verdade era..', 'eu o vi' are in article-clitic.js)
  detVerbNoun,
  [
    // 'preciso que..', 'eu preciso de ajuda' - verb-use of 'preciso'
    // but not 'o trabalho preciso', where it stays an adjective
    { match: '^[preciso] (que|de|#Infinitive)', group: 0, tag: 'Verb', reason: 'preciso-verb' },
    { match: '(#Pronoun|#Negative|#Adverb) [preciso] (que|de|#Infinitive)', group: 0, tag: 'Verb', reason: 'pron-preciso-verb' },
    // ==subjunctive context==
    // 'espero que fale', 'talvez ele venha', 'que você não fale'
    { match: '(que|talvez|embora) (#Pronoun|#Negative)? (#Pronoun|#Negative)? [#Imperative]', group: 0, tag: 'Subjunctive', reason: 'que-subjunctive' },
    // ==compound tenses==
    // 'tenho falado' - present perfect
    { match: `[${ter}] #Adverb? #PastParticiple`, group: 0, tag: 'Auxiliary', reason: 'ter-participle' },
    { match: `${ter} #Adverb? [#PastParticiple]`, group: 0, tag: 'PerfectTense', reason: 'present-perfect' },
    // 'tinha falado', 'havia falado' - pluperfect
    { match: `[${tinha}] #Adverb? #PastParticiple`, group: 0, tag: 'Auxiliary', reason: 'tinha-participle' },
    { match: `${tinha} #Adverb? [#PastParticiple]`, group: 0, tag: 'Pluperfect', reason: 'pluperfect-compound' },
    // 'terá falado', 'teria falado', 'tenha falado' - other perfect forms
    { match: `[${terOther}] #Adverb? #PastParticiple`, group: 0, tag: 'Auxiliary', reason: 'ter-fut-participle' },
    { match: `${terOther} #Adverb? [#PastParticiple]`, group: 0, tag: 'PerfectTense', reason: 'other-perfect' },
  ],
  [
    // ===auxiliary verbs==
    // está a comer - 'a' stays a preposition
    { match: '[{estar}] a? #Verb', group: 0, tag: 'Auxiliary', reason: 'está-a-verb' },
  ],
  [
    // ele vai cantar
    { match: '[{ir}] #Verb', group: 0, tag: 'Auxiliary', reason: 'ir-verb' },
  ],
  [
    // ele havia falado
    { match: '[{haver}] #Verb', group: 0, tag: 'Auxiliary', reason: 'haver-verb' },
  ],
  [
    // Ele quer mostrar
    { match: '[{querer}] #Verb', group: 0, tag: 'Auxiliary', reason: 'querer-verb' },
  ],
  [
    // future tense
    { match: '[{ser}] #Verb', group: 0, tag: 'Auxiliary', reason: 'ser-verb' },
  ],
  [
    // ==modals==
    { match: '[{poder}] #Verb', group: 0, tag: 'Modal', reason: 'could-verb' },
    { match: '{poder} ter #Noun', tag: '#Modal #Auxiliary #Verb', reason: 'could-have-noun' },
  ],
  [
    { match: '[{poder} ter] #Verb', group: 0, tag: '#Modal #Auxiliary', reason: 'could-have-verb' },
    // must
    { match: '[{dever}] #Verb', group: 0, tag: 'Modal', reason: 'must-verb' },
  ],
  [
    // ==reflexive verbs==
    { match: '#Verb [(me|se|te|nos)]', group: 0, tag: 'Reflexive', reason: 'verb-se' },
    { match: '[(me|se|te|nos)] #Verb', group: 0, tag: 'Reflexive', reason: 'se-verb' },
  ],
]
