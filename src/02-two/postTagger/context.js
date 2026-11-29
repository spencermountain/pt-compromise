import { getStr, has, hasAny, hasPunct, isLower, isFinite, isNoun, hasOtherVerb, retagger } from './_lib.js'
import { getParticiple } from './copula-adjective.js'

// small decisions that the words around a term make

// a preposition wants a noun, or an infinitive, after it - 'castelo de areia', 'sem falta'
const prepositions = new Set('de,com,sem,em,por,sobre,sob,contra,desde'.split(','))
// 'lá fora', 'para fora'
const places = new Set('lá,cá,aí,ali,aqui'.split(','))
// forms of 'ter' and 'haver', that make a compound tense - 'tinha chegado'
const isAux = /^(ter|tendo|tido|tenh|tens?$|tem$|têm$|temos$|tendes$|tinh|tính|tiv|h[aá]$|hei$|hás$|hão$|hav|houv|haj)/
// 'ficou cansado', 'parece fechada' are in ./copula-adjective.js
const isLinking = /^(fi(c|qu)|pare[cç]|continu|permane[cç]|torn)/
// 'nada de novo', 'algo de bom'
const vague = new Set('nada,algo,tudo,pouco,muito,alguma,nenhuma'.split(','))
const adverbial = new Set('novo,longe,perto,certo,repente,imediato'.split(','))
// the name of a language is a noun, and its adjective - 'fala inglês', 'um livro em português'
const languages = new Set('português,inglês,francês,espanhol,alemão,italiano,russo,japonês,chinês,árabe,grego,holandês,sueco,coreano,polaco,polonês,turco,hebraico,latim,mandarim,galego,catalão'.split(','))
// adjectives that describe a verb, too - 'fala alto', 'custa caro', 'sente-se melhor'
const flat = new Set('alto,baixo,rápido,melhor,pior,forte,claro,direito,certo,errado,fundo,caro,barato,sério'.split(','))
const persons = ['FirstPerson', 'SecondPerson', 'ThirdPerson', 'FirstPersonPlural', 'SecondPersonPlural', 'ThirdPersonPlural']
// 'a casa pintada', but not 'o jogo partida' - does this form of a participle agree with its noun?
const agrees = function (noun, str) {
  const isPlural = (s) => /[^u]s$/.test(s)
  if (has(noun, 'Plural') !== isPlural(str) && isPlural(noun.normal) !== isPlural(str)) {
    return false
  }
  const isFem = /as?$/.test(str)
  if (has(noun, 'FemaleNoun') || has(noun, 'MaleNoun')) {
    return has(noun, 'FemaleNoun') === isFem
  }
  // 'o braço', 'a porta' show it
  const ending = noun.normal.replace(/s$/, '')
  if (/[^ei]o$/.test(ending)) {
    return !isFem
  }
  return true
}
// a diminutive of an adverb is one too - 'baixinho', 'devagarinho', 'cedinho', 'pertinho', 'agorinha'
const plain = (str) => str.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const fromDiminutive = function (str, world) {
  const found = str.match(/^(.{3,})inh[oa]$/)
  if (!found) {
    return null
  }
  const lexicon = world.model.one.lexicon
  const stem = found[1].replace(/qu$/, 'c').replace(/gu$/, 'g')
  const isAdverb = (s) => lexicon.hasOwnProperty(s) && [lexicon[s]].flat().includes('Adverb')
  if ([stem, stem + 'o', stem + 'a', stem + 'e'].some(isAdverb)) {
    return 'adverb'
  }
  return Array.from(flat).some((s) => plain(s) === stem + 'o') ? 'flat' : null
}
// the ending of an adjective, on a word that we do not know - 'paroquial', 'rochosas', 'pequenino'
const adjEnding = /(al|ais|[áí]vel|[áí]veis|[ae]ntes?|enses?|ês|es[ae]s?|os[oa]s?|iv[oa]s?|ic[oa]s?|[áó]ri[oa]s?|eir[oa]s?|inh[oa]s?|in[oa]s?|it[oa]s?|[ai]d[oa]s?|ent[oa]s?|an[oa]s?|onh[oa]s?|ud[oa]s?|estres?)$/
// .. and the endings that a verb can not have, after its subject - 'o homem alto', but 'a menina chora'
const notVerb = /(o|os|as|l|is|ês|ntes|es)$/
const maleA = /([eoa]ma|ista)$|^(dia|mapa|planeta|clima|sofá)$/
const maleWords = new Set('o,os,um,uns,este,estes,esse,esses,aquele,aqueles,meu,meus,teu,teus,seu,seus,nosso,nossos,vosso,vossos,outro,outros,todo,todos,muito,muitos,algum,alguns,nenhum,dois'.split(','))
const femaleWords = new Set('a,as,uma,umas,esta,estas,essa,essas,aquela,aquelas,minha,minhas,tua,tuas,sua,suas,nossa,nossas,vossa,vossas,outra,outras,toda,todas,muita,muitas,alguma,algumas,nenhuma,duas'.split(','))
// the gender of a noun - by its tags, its ending, or the words before it - 'o leite', 'esta noite'
const genderOf = function (terms, n) {
  const noun = terms[n]
  if (has(noun, 'FemaleNoun') || has(noun, 'MaleNoun')) {
    return has(noun, 'FemaleNoun') ? 'f' : 'm'
  }
  const str = noun.normal.replace(/s$/, '')
  if (maleA.test(str)) {
    return 'm'
  }
  if (/(ção|são|dade|agem|tude|ice)$/.test(str) || /a$/.test(str)) {
    return 'f'
  }
  if (/[^ã]o$/.test(str)) {
    return 'm'
  }
  for (let k = n - 1; k >= 0 && k > n - 4 && !hasPunct(terms[k]); k -= 1) {
    const word = getStr(terms[k])
    if (maleWords.has(word) || femaleWords.has(word)) {
      return maleWords.has(word) ? 'm' : 'f'
    }
    if (!hasAny(terms[k], ['Adjective', 'Possessive', 'Value', 'Determiner'])) {
      break
    }
  }
  return null
}
// 'no pátio [enquanto] a mãe prepara' - a word before an article, its noun, and their verb is no adjective
const articles = new Set('o,a,os,as,um,uma,uns,umas'.split(','))
const opensClause = function (terms, i) {
  const next = terms[i + 1]
  if (!next || /[,;:]/.test(terms[i].post)) {
    return false
  }
  const isDet = next.tags.has('Determiner') || next.tags.has('Possessive') || articles.has(next.normal)
  if (!isDet) {
    return false
  }
  for (let n = i + 2; n < terms.length && n < i + 6; n += 1) {
    if (isFinite(terms[n])) {
      return n > i + 2
    }
    if (/[,;:]/.test(terms[n].post) || hasAny(terms[n], ['Preposition', 'Conjunction'])) {
      return false
    }
  }
  return false
}
// could this unknown word be an adjective of the noun before it?
const describes = function (terms, n, str) {
  const noun = terms[n]
  const isPlural = (s) => /[^u]s$/.test(s)
  if ((has(noun, 'Plural') || isPlural(noun.normal)) !== isPlural(str)) {
    return false
  }
  let gender = /[^ã]os?$/.test(str) ? 'm' : null
  gender = /as?$/.test(str) ? 'f' : gender
  // 'o salão paroquial' has no gender to show - but 'o peixe espada' has the wrong one
  return !gender || gender === genderOf(terms, n)
}
const adjTags = function (str) {
  const tags = ['Adjective']
  if (/[^ã][oa]s?$/.test(str)) {
    tags.push(/as?$/.test(str) ? 'FemaleAdjective' : 'MaleAdjective')
  }
  if (/[^u]s$/.test(str)) {
    tags.push('PluralAdjective')
  }
  return tags
}
// a diminutive of an adjective that we know - 'pequenino', 'miudinha', 'bonitinho'
const smallAdjective = function (str, world) {
  const found = str.match(/^(.{3,}?)(z?inh|in|it)([oa])s?$/)
  if (!found) {
    return false
  }
  const lexicon = world.model.one.lexicon
  const { adjForms } = world.model.two
  const stem = found[1].replace(/qu$/, 'c').replace(/gu$/, 'g')
  const isAdj = (s) => (lexicon.hasOwnProperty(s) && /Adjective/.test(lexicon[s])) || adjForms.hasOwnProperty(s)
  // 'miud' + 'o' is 'miúdo'
  const accents = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' }
  const stressed = stem.replace(/([aeiou])([^aeiou]*)$/, (_, v, rest) => accents[v] + rest)
  return [stem + 'o', stem + 'e', stem, stressed + 'o'].some(isAdj)
}
// 'muito fina', 'demasiado altas' - a quantity would agree with its noun - 'muita água'
const invariable = new Set('muito,pouco,demasiado,tão,bastante'.split(','))
// words that begin a clause, whose verb may sit beside the next one - 'o carro que comprei gasta muito'
const clauseStart = new Set('que,onde,quem,quando,se,como,porque,enquanto,quanto'.split(','))
const speech = /^(di[zg]|diss|dir[eáí]|ach|pens|crei|sei$|sab|esper|respond|pergunt|grit)/
// adjectives that come before their noun - 'a pequena francesa', 'um grande amigo'
const prenominal = new Set(
  'bom,boa,bons,boas,mau,má,maus,más,grande,grandes,pequeno,pequena,pequenos,pequenas,novo,nova,novos,novas,velho,velha,velhos,velhas,jovem,jovens,belo,bela,belos,belas,lindo,linda,pobre,pobres,simples,único,única,últimos,último,última,primeiro,primeira,próximo,próxima,outro,outra,outros,outras,mesmo,mesma,antigo,antiga,melhor,pior,maior,menor,certo,certa,tal,próprio,própria,verdadeiro,verdadeira,querido,querida'.split(',')
)
const weekdays = new Set('segunda,terça,quarta,quinta,sexta,segundas,terças,quartas,quintas,sextas'.split(','))
// 'para aqui', 'para logo' - but 'para sempre', 'para amanhã' are the preposition
const stopWords = new Set('aqui,ali,aí,lá,cá,logo,já,bem,mal,devagar,depressa'.split(','))
const dayAdjectives = new Set('próxima,última,passada'.split(','))
const dayWords = new Set('próxima,última,passada,toda,cada,esta,essa'.split(','))
const demonstratives = new Set('este,esta,estes,estas,esse,essa,esses,essas,aquele,aquela,aqueles,aquelas'.split(','))
const degree = new Set('tão,muito,mais,menos,bem,demasiado,pouco'.split(','))

const contextRules = function (view) {
  const world = view.world
  const retag = retagger(world)
  const { adjForms } = world.model.two
  const lexicon = world.model.one.lexicon
  view.docs.forEach((terms) => {
    terms.forEach((term, i) => {
      const tags = term.tags
      const str = term.normal
      const prev = terms[i - 1]
      const before = prev && !hasPunct(prev) ? prev : null
      const next = hasPunct(term) ? null : terms[i + 1]

      // ==verbs that are not verbs==
      if (tags.has('Verb')) {
        // a verb has no capital, inside a sentence - 'morava em Faro'
        // .. but a name may be the subject of one, in a title - 'O João Canta bem'
        if (before && /^\p{Lu}\p{Ll}/u.test(term.text) && !/["“«(]/.test(term.pre || '')) {
          const isSubject = isNoun(before) && /^\p{Lu}/u.test(before.text) && has(terms[i - 2] || before, 'Determiner')
          const isItsVerb = isFinite(term) && (tags.has('ThirdPerson') || !persons.some((tag) => tags.has(tag))) && !hasOtherVerb(terms, i)
          if (!(isSubject && isItsVerb)) {
            retag(term, 'ProperNoun', 'capital-verb')
            return
          }
        }
        // 'comer fora', 'lá fora', 'fora de casa' - not the pluperfect of 'ser'
        if (str === 'fora' && tags.has('Copula')) {
          const isPlace = has(before, 'Preposition') || (before && places.has(before.normal)) || (next && getStr(next) === 'de')
          // 'jantamos fora às sextas' - but 'tinha fora', 'ele fora'
          const isOut = isFinite(before) && !hasAny(before, ['Copula', 'Auxiliary']) && !isAux.test(before.normal) && !hasAny(next, ['PastParticiple', 'Adjective'])
          if (isPlace || isOut || (has(before, 'Verb') && !hasAny(next, ['PastParticiple', 'Adjective', 'Determiner']))) {
            retag(term, 'Adverb', 'fora-adverb')
          }
          return
        }
        // 'o sistema solar', 'um movimento circular' - an adjective that is an infinitive too
        if (tags.has('Infinitive') && adjForms.hasOwnProperty(str) && isNoun(before) && !has(before, 'ProperNoun') && isLower(term)) {
          retag(term, adjForms[str], 'noun-adjective')
          return
        }
        // 'um castelo de areia'
        const isPrep = before && has(before, 'Preposition') && prepositions.has(getStr(before))
        if (isPrep && isFinite(term) && isLower(term) && !hasAny(term, ['Copula', 'Auxiliary'])) {
          retag(term, 'Noun', 'preposition-noun')
          return
        }
        // 'comprou fatias', 'usa cola' - a second verb, right after the first one, is its object
        const isSecond = isFinite(term) && isLower(term) && isFinite(before) && !hasAny(term, ['Copula', 'Auxiliary', 'Modal', 'Subjunctive'])
        // .. but 'o hotel onde ficámos tinha..', 'disse vem cá' are two verbs
        const inClause = () => terms.slice(0, i - 1).reverse().findIndex((t) => hasPunct(t) || clauseStart.has(t.normal))
        const isObject = isSecond && !hasAny(before, ['Copula', 'Auxiliary', 'Modal']) && !isAux.test(before.normal) && !isAux.test(str) && !speech.test(before.normal)
        if (isObject && (inClause() === -1 || hasPunct(terms.slice(0, i - 1).reverse()[inClause()]))) {
          retag(term, /[^u]s$/.test(str) ? ['Noun', 'Plural'] : 'Noun', 'verb-verb-noun')
          return
        }
        // 'chegou atrasado', 'saiu ferido' - but 'tinha chegado'
        if (tags.has('PastParticiple') && isFinite(before) && !hasAny(before, ['Copula', 'Auxiliary']) && !isAux.test(before.normal)) {
          retag(term, 'Adjective', 'verb-participle')
          return
        }
      }

      // ==nouns that are adjectives==
      // 'uma voz bonita', 'velha mas bonita' - a name has its capital
      if (hasAny(term, ['FirstName', 'FemaleName', 'MaleName']) && isLower(term) && adjForms.hasOwnProperty(str)) {
        retag(term, adjForms[str], 'lower-case-name')
      }
      // 'o braço partido', 'uma casa construída em 1900'
      const isParticiple = tags.has('PastParticiple') || (isNoun(term) && !tags.has('ProperNoun') && isLower(term))
      if (isParticiple && isNoun(before) && !has(before, 'ProperNoun') && agrees(before, str)) {
        // .. or one that the tagger guessed, by its ending - 'o peixe grelhado'
        const isGuess = tags.has('PastParticiple') && !lexicon.hasOwnProperty(str)
        const found = getParticiple(str, world) || (isGuess ? adjTags(str) : null)
        if (found) {
          retag(term, found, 'noun-participle')
          return
        }
      }
      if (isNoun(term) && isLower(term) && !tags.has('ProperNoun') && before) {
        const isKnown = lexicon.hasOwnProperty(str)
        if (isNoun(before) && !has(before, 'ProperNoun')) {
          // 'o relatório final', 'a casa vizinha', 'um cliente estrangeiro' - a noun that is an adjective too
          if (adjForms.hasOwnProperty(str) && agrees(before, str)) {
            retag(term, adjForms[str], 'noun-adjective')
            return
          }
          // 'o salão paroquial', 'as encostas rochosas' - a word that we do not know, that looks like one
          // (a clause with no verb yet may want this word - 'a menina chora')
          if (!isKnown && describes(terms, i - 1, str) && !opensClause(terms, i)) {
            const elsewhere = hasOtherVerb(terms, i)
            const looksLike = adjEnding.test(str) || smallAdjective(str, world)
            if ((looksLike && (elsewhere || notVerb.test(str))) || (elsewhere && /[oa]s?$/.test(str))) {
              retag(term, adjTags(str), 'noun-unknown-adjective')
              return
            }
          }
        }
        // 'a garganta muito inflamada', 'fatias demasiado finas'
        if (!isKnown && has(before, 'Adverb') && invariable.has(before.normal) && /(as?|os|es|is)$/.test(str)) {
          retag(term, adjTags(str), 'degree-adjective')
          return
        }
      }

      // 'na sexta', 'de segunda a sexta', 'esta quinta' - a weekday, and not 'a segunda casa'
      if (weekdays.has(str) && !tags.has('WeekDay') && !hasAny(next, ['Noun', 'Adjective', 'Value'])) {
        const isNamed = before && dayWords.has(getStr(before))
        const isDay = isNamed || (tags.has('Value') && hasAny(before, ['Determiner', 'Preposition']))
        if (isDay && !/-/.test(term.post || '')) {
          retag(term, ['WeekDay'], 'ordinal-weekday')
          // 'na [próxima] terça'
          if (isNoun(before) && dayAdjectives.has(before.normal)) {
            retag(before, ['Adjective', 'FemaleAdjective'], 'weekday-adjective')
          }
          return
        }
      }

      if (tags.has('Adjective')) {
        const noNoun = !isNoun(next)
        // 'uma vista bonita', 'o público jovem' - of two adjectives with no noun, the first one is the noun
        // .. but 'a pequena francesa', 'o velho doente'
        const isPair = has(before, 'Adjective') && !hasPunct(terms[i - 2] || term) && hasAny(terms[i - 2], ['Determiner', 'Possessive'])
        if (isPair && noNoun && !has(next, 'Adjective') && isLower(before) && !prenominal.has(before.normal) && lexicon.hasOwnProperty(before.normal)) {
          retag(before, /[^u]s$/.test(before.normal) ? ['Noun', 'Plural'] : 'Noun', 'adjective-pair')
        }
        // 'aquele restaurante serve peixe', 'o meu assistente chega' - the clause wants its verb, and its noun
        const isDet = before && (demonstratives.has(getStr(before)) || has(before, 'Possessive'))
        if (isDet && isFinite(next) && !hasAny(next, ['Copula', 'Auxiliary']) && isLower(term) && !hasOtherVerb(terms, i + 1)) {
          retag(term, 'Noun', 'determiner-adjective')
          return
        }
        // ==adjectives that are nouns==
        // 'suco de laranja', 'aula de inglês' - but 'nada de novo'
        const isOf = before && getStr(before) === 'de' && isNoun(terms[i - 2]) && !vague.has(terms[i - 2].normal)
        if (isOf && noNoun && !adverbial.has(str)) {
          retag(term, 'Noun', 'de-noun')
          return
        }
        // 'ela fala inglês', 'escrito em português'
        // .. and 'aprender japonês', 'alemão e francês'
        const isVerb = has(before, 'Verb') && !has(before, 'Copula') && !has(before, 'PastParticiple') && !isLinking.test(before.normal)
        const isListed = before && /^(e|ou)$/.test(before.normal) && terms[i - 2] && languages.has(terms[i - 2].normal) && isNoun(terms[i - 2])
        const isSpoken = isVerb || isListed || (before && getStr(before) === 'em')
        if (languages.has(str) && isSpoken && noNoun) {
          retag(term, 'Noun', 'language-noun')
          return
        }
        // ==adjectives that are adverbs==
        // 'estava mesmo delicioso', 'fica mesmo atrás da igreja' - but 'o mesmo carro'
        if (str === 'mesmo' && has(before, 'Verb') && hasAny(next, ['Adjective', 'Adverb', 'Preposition', 'PastParticiple'])) {
          retag(term, 'Adverb', 'mesmo-really')
          return
        }
        // 'não fales tão alto', 'ela sente-se melhor'
        if (flat.has(str) && noNoun && !has(next, 'Adjective')) {
          let n = i - 1
          while (n > 0 && !hasPunct(terms[n]) && (degree.has(terms[n].normal) || (has(terms[n], 'Pronoun') && /-/.test(terms[n - 1].post)))) {
            n -= 1
          }
          const verb = terms[n]
          if (verb && !hasPunct(verb) && isFinite(verb) && !has(verb, 'Copula') && !isLinking.test(verb.normal)) {
            retag(term, 'Adverb', 'verb-adverb')
          }
        }
        return
      }

      // 'chora baixinho', 'chegou cedinho', 'fica pertinho de casa'
      if (isNoun(term) && isLower(term) && !tags.has('ProperNoun') && !hasAny(before, ['Determiner', 'Possessive', 'Value', 'Preposition'])) {
        const kind = fromDiminutive(str, world)
        const afterVerb = isFinite(before) && !has(before, 'Copula') && !isNoun(next)
        if (kind === 'adverb' || (kind === 'flat' && afterVerb)) {
          retag(term, 'Adverb', 'diminutive-adverb')
          return
        }
      }

      // 'o motorista para no semáforo', 'ele nunca para' - the verb 'parar', and not 'for'
      if (str === 'para' && tags.has('Preposition') && before && (isNoun(before) || has(before, 'Pronoun') || has(before, 'Negative') || getStr(before) === 'nunca')) {
        const stops = !next || stopWords.has(next.normal) || (has(next, 'Preposition') && getStr(next) !== 'a')
        const isSubject = !has(terms[i - 2], 'Preposition') || hasPunct(terms[i - 2])
        if (stops && isSubject && !terms.some((t) => isFinite(t))) {
          retag(term, ['Verb', 'PresentTense', 'ThirdPerson'], 'para-stops')
          return
        }
      }

      // 'penso, logo existo', 'logo que chegar' - a conjunction, and not 'soon'
      if (str === 'logo' && tags.has('Adverb') && next && ((prev && /,/.test(prev.post) && isFinite(next)) || next.normal === 'que')) {
        retag(term, 'Conjunction', 'logo-thus')
      }
    })
  })
}
export default contextRules
