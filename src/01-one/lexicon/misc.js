
const lex = {
  'não': 'Negative',
  'nunca': 'Negative',
  'termos': 'Verb'
}

// ==small words, that no list has - or has as something else==
// (an unknown word is a guessed noun, which a later rule may take for an adjective - 'no pátio [enquanto] a mãe ..')
const small = {
  Negative: ['jamais', 'tampouco'],
  Conjunction: ['enquanto', 'contudo', 'todavia', 'portanto', 'entretanto', 'porquanto', 'conquanto', 'consoante', 'senão'],
  Preposition: ['após', 'ante', 'salvo'],
  Adverb: ['inclusive', 'sobretudo', 'apesar', 'ademais', 'ora', 'trás', 'doravante', 'aliás', 'afinal', 'enfim', 'talvez'],
  Pronoun: ['alguém', 'ninguém', 'tudo', 'algo', 'outrem'],
}
Object.keys(small).forEach(tag => {
  small[tag].forEach(str => {
    lex[str] = tag
  })
})

// ==question words==
// 'como' and 'que' are conjunctions too, so they are done by the sentence - see ../../02-two/postTagger/questions.js
const questions = [
  'o que',//what?
  'quê',//what?
  'quem',//who?
  'qual',//which?
  'quais',
  'porquê',//why?
  'por quê',
  'quando',//when?
  'onde',//where?
  'aonde',//where to?
  'quanto',//how much?
  'quanta',
  'quantos',//how many?
  'quantas',
  'quão',//how?
]
questions.forEach(str => {
  lex[str] = 'QuestionWord'
})

// ==greetings and interjections==
// 'obrigado', 'adeus', 'por favor' and 'bom dia' are other words too - see ../../02-two/postTagger/expressions.js
const expressions = [
  'olá',//hello
  'oi',//hi
  'alô',
  'tchau',//bye
  'sim',//yes
  'ah',
  'oh',
  'ei',
  'ops',
  'ufa',
  'nossa senhora',
  'até logo',//see you later
  'até amanhã',//see you tomorrow
  'até já',
]
expressions.forEach(str => {
  lex[str] = 'Expression'
})

// ==today, tomorrow, yesterday==
const dates = ['hoje', 'amanhã', 'ontem', 'anteontem']
dates.forEach(str => {
  lex[str] = 'Date'
})

//possessive pronouns
const poss = [
  'meu',
  'meus',// (masc.)
  'minha',
  'minhas',// (fem.)	my/mine
  'teu',
  'teus',// (masc.)
  'tua',
  'tuas',// (fem.)  
  'seu',
  'seus',// (masc.)
  'sua',
  'suas',// (fem.)	your/yours (singular)
  'dele',
  'dela',	//his/hers/its
  'nosso',
  'nossos',// (masc.)
  'nossa',
  'nossas',// (fem.)	our/ours
  'vosso',
  'vossos',// (masc.)
  'vossa',
  'vossas',// (fem.)	your/yours (plural)
  'deles',
  'delas',	//their/theirs
]
poss.forEach(str => {
  lex[str] = ['Possessive', 'Pronoun']
})

// feminine forms of common person-nouns, whose masculine ends in -o
const femNouns = [
  'aluna',
  'amiga',
  'médica',
  'advogada',
  'engenheira',
  'enfermeira',
  'vizinha',
  'cozinheira',
  'garota',
  'companheira',
  'secretária',
  'menina',
  'filha',
  'irmã',
  'atriz',
]
femNouns.forEach(str => {
  lex[str] = ['Noun', 'FemaleNoun', 'Singular']
  const pl = str === 'atriz' ? 'atrizes' : str + 's'
  lex[pl] = ['Noun', 'FemaleNoun', 'Plural']
})

const forms = ['FirstPerson', 'SecondPerson', 'ThirdPerson', 'FirstPersonPlural', 'SecondPersonPlural', 'ThirdPersonPlural']
const addCopulas = (arr, tags) => {
  if (typeof tags === 'string') {
    tags = [tags]
  }
  arr.forEach((str, i) => {
    if (lex[str]) {
      return
    }
    // forms shared between persons, like 'era' (1st + 3rd) get no person-tag
    if (arr.indexOf(str) !== arr.lastIndexOf(str)) {
      lex[str] = ['Copula'].concat(tags)
    } else {
      lex[str] = ['Copula', forms[i]].concat(tags)
    }
  })
}
// copula ser
// note: indicative tenses are listed before their (less-common) subjunctive homographs
lex['sido'] = ['PastParticiple', 'Copula']
lex['sendo'] = ['Gerund', 'Copula']
lex['sê'] = ['Imperative', 'Copula', 'SecondPerson']
lex['sede'] = ['Imperative', 'Copula', 'SecondPersonPlural']
addCopulas(['ser', 'seres', 'ser', 'sermos', 'serdes', 'serem'], 'Infinitive')
addCopulas(['sou', 'és', 'é', 'somos', 'sois', 'são'], 'PresentTense')
addCopulas(['fui', 'foste', 'foi', 'fomos', 'fostes', 'foram'], 'PastTense')
addCopulas(['era', 'eras', 'era', 'éramos', 'éreis', 'eram'], 'Imperfect')
addCopulas(['fora', 'foras', 'fora', 'fôramos', 'fôreis', 'foram'], 'Pluperfect')
addCopulas(['serei', 'serás', 'será', 'seremos', 'sereis', 'serão'], 'FutureTense')
addCopulas(['seria', 'serias', 'seria', 'seríamos', 'seríeis', 'seriam'], 'Conditional')
addCopulas(['seja', 'sejas', 'seja', 'sejamos', 'sejais', 'sejam'], ['PresentTense', 'Subjunctive'])
addCopulas(['fosse', 'fosses', 'fosse', 'fôssemos', 'fôsseis', 'fossem'], ['Imperfect', 'Subjunctive'])
addCopulas(['for', 'fores', 'for', 'formos', 'fordes', 'forem'], ['FutureTense', 'Subjunctive'])

// copula estar
lex['estado'] = ['PastParticiple', 'Copula']
lex['estando'] = ['Gerund', 'Copula']
lex['estai'] = ['Imperative', 'Copula', 'SecondPersonPlural']
// 'está' is far more often present-tense than imperative
addCopulas(['estar', 'estares', 'estar', 'estarmos', 'estardes', 'estarem'], 'Infinitive')
addCopulas(['estou', 'estás', 'está', 'estamos', 'estais', 'estão'], 'PresentTense')
addCopulas(['estive', 'estiveste', 'esteve', 'estivemos', 'estivestes', 'estiveram'], 'PastTense')
addCopulas(['estava', 'estavas', 'estava', 'estávamos', 'estáveis', 'estavam'], 'Imperfect')
addCopulas(['estivera', 'estiveras', 'estivera', 'estivéramos', 'estivéreis', 'estiveram'], 'Pluperfect')
addCopulas(['estarei', 'estarás', 'estará', 'estaremos', 'estareis', 'estarão'], 'FutureTense')
addCopulas(['estaria', 'estarias', 'estaria', 'estaríamos', 'estaríeis', 'estariam'], 'Conditional')
addCopulas(['esteja', 'estejas', 'esteja', 'estejamos', 'estejais', 'estejam'], ['PresentTense', 'Subjunctive'])
addCopulas(['estivesse', 'estivesses', 'estivesse', 'estivéssemos', 'estivésseis', 'estivessem'], ['Imperfect', 'Subjunctive'])
addCopulas(['estiver', 'estiveres', 'estiver', 'estivermos', 'estiverdes', 'estiverem'], ['FutureTense', 'Subjunctive'])


export default lex
