import test from 'tape'
import nlp from '../../_lib.js'
const here = '[context] '

// one match for the whole sentence
const testAll = function (t, arr) {
  arr.forEach((a) => {
    const [str, match] = a
    t.equal(nlp(str).has('^' + match + '$'), true, here + str)
  })
}

test('a name, and its verb:', function (t) {
  testAll(t, [
    ['O João Canta bem', '#Determiner #Noun #Verb #Adverb'],
    ['Morava em Faro', '#Verb #Preposition #ProperNoun'],
    ['O Pedro Pinto chegou', '#Determiner #Noun #ProperNoun #Verb'],
  ])
  t.end()
})

test('a verb that is a noun, or an adjective, too:', function (t) {
  testAll(t, [
    ['Para ela conta muito', '#Preposition #Pronoun #Verb #Adverb'],
    ['Com eles trabalho melhor', '#Preposition #Pronoun #Verb #Adverb'],
    ['A casa dela conta muito', '#Determiner #Noun #Preposition #Pronoun #Verb #Adverb'],
    ['O jogo dura pouco', '#Determiner #Noun #Verb #Adverb'],
    ['A viagem dura muito', '#Determiner #Noun #Verb #Adverb'],
    ['Vivo perto de Lisboa', '#Verb #Adverb #Preposition #City'],
    ['Compra pão e leite', '#Verb #Noun #Conjunction #Noun'],
    // .. and where it stays
    ['A casa limpa é bonita', '#Determiner #Noun #Adjective #Copula #Adjective'],
    ['Duro de roer', '#Adjective #Preposition #Infinitive'],
    ['Conta corrente', '#Noun #Adjective'],
    ['Trabalho escravo', '#Noun #Noun'],
  ])
  t.end()
})

test('um is a pronoun, too:', function (t) {
  testAll(t, [
    ['Cada um sabe de si', '#Determiner #Pronoun #Verb #Preposition #Pronoun'],
    ['Qualquer um sabe isso', '#Determiner #Pronoun #Verb #Pronoun'],
    ['Um corre, outro anda', '#Pronoun #Verb #Pronoun #Verb'],
    ['Uns cantam, outros dançam', '#Pronoun #Verb #Pronoun #Verb'],
    ['uma fala longa', '#Determiner #Noun #Adjective'],
    ['Um trabalho difícil', '#Determiner #Noun #Adjective'],
  ])
  t.end()
})

test('indirect questions:', function (t) {
  testAll(t, [
    ['Não sei onde ele mora', '#Negative #Verb #QuestionWord #Pronoun #Verb'],
    ['Não sei como ele faz isso', '#Negative #Verb #QuestionWord #Pronoun #Verb #Pronoun'],
    ['Diz-me quem veio', '#Verb #Pronoun #QuestionWord #Verb'],
    ['Perguntou-me quando chegam', '#Verb #Pronoun #QuestionWord #Verb'],
    // .. and the ones that are not
    ['a casa onde moro', '#Determiner #Noun #Conjunction #Verb'],
    ['Ele disse quando chegou', '#Pronoun #Verb #Conjunction #Verb'],
    ['Sei que ele vem', '#Verb #Conjunction #Pronoun #Verb'],
  ])
  t.end()
})

test('adjectives in -ido are not all participles:', function (t) {
  const arr = ['húmido', 'úmido', 'tímido', 'rápido', 'sólido', 'líquido', 'válido', 'ácido', 'pálida', 'húmidos']
  arr.forEach((str) => {
    const doc = nlp('está ' + str)
    t.equal(doc.has(str + '$') && doc.match(str).has('#Adjective'), true, here + str + ' #Adjective')
    t.equal(doc.match(str).has('#PastParticiple'), false, here + str + ' not #PastParticiple')
  })
  t.equal(nlp('tinha comido').match('comido').has('#PastParticiple'), true, here + 'comido #PastParticiple')
  t.end()
})

test('a participle agrees with its noun:', function (t) {
  testAll(t, [
    ['a porta pintada', '#Determiner #Noun #Adjective'],
    ['os braços partidos', '#Determiner #Noun #Adjective'],
    ['o jogo partida', '#Determiner #Noun #Noun'],
  ])
  t.end()
})

test('small adverbs:', function (t) {
  testAll(t, [
    ['A criança chora baixinho', '#Determiner #Noun #Verb #Adverb'],
    ['Ele chegou cedinho', '#Pronoun #Verb #Adverb'],
    ['Fala devagarinho', '#Verb #Adverb'],
    ['Comeu um bolinho', '#Verb #Determiner #Noun'],
    ['Nós jantamos fora', '#Pronoun #Verb #Adverb'],
  ])
  t.end()
})

test('weekdays without -feira:', function (t) {
  testAll(t, [
    ['Na sexta vou ao cinema', '#Preposition #Determiner #WeekDay #Verb #Preposition #Determiner #Noun'],
    ['de segunda a sexta', '#Preposition #WeekDay . #WeekDay'],
    ['na próxima terça', '#Preposition #Determiner #Adjective #WeekDay'],
    ['a segunda casa', '#Determiner #Ordinal #Noun'],
  ])
  t.end()
})

test('para is a verb, too:', function (t) {
  testAll(t, [
    ['O motorista para no semáforo', '#Determiner #Noun #Verb #Preposition #Determiner #Noun'],
    ['Ele nunca para', '#Pronoun #Negative #Verb'],
    ['O livro para a Maria', '#Determiner #Noun #Preposition #Determiner #Person'],
    ['Um bilhete para amanhã', '#Determiner #Noun #Preposition #Date'],
    ['Vou para casa', '#Verb #Preposition #Noun'],
  ])
  t.end()
})

test('a determiner wants its noun:', function (t) {
  testAll(t, [
    ['Aquele restaurante serve peixe fresco', '#Determiner #Noun #Verb #Noun #Adjective'],
    ['Essa nova fala é boa', '#Determiner #Adjective #Noun #Copula #Adjective'],
  ])
  t.end()
})

// ==level-2 sentences==
test('an adjective, after its noun:', function (t) {
  testAll(t, [
    ['O relatório final chegou', '#Determiner #Noun #Adjective #Verb'],
    ['um cliente estrangeiro', '#Determiner #Noun #Adjective'],
    ['a casa vizinha', '#Determiner #Noun #Adjective'],
    ['o braço direito', '#Determiner #Noun #Adjective'],
    ['o sistema solar', '#Determiner #Noun #Adjective'],
    ['o peixe grelhado', '#Determiner #Noun #Adjective'],
    ['uma dor aguda', '#Determiner #Noun #Adjective'],
    ['a pele seca', '#Determiner #Noun #Adjective'],
    // .. and words that we do not know
    ['O salão paroquial fecha cedo', '#Determiner #Noun #Adjective #Verb #Adverb'],
    ['As encostas pedregosas são altas', '#Determiner #Noun #Adjective #Copula #Adjective'],
    ['O bebé pequenino dorme', '#Determiner #Noun #Adjective #Verb'],
    ['A chuva miudinha molhou a roupa', '#Determiner #Noun #Adjective #Verb #Determiner #Noun'],
    ['A ponte romana é antiga', '#Determiner #Noun #Adjective #Copula #Adjective'],
    ['em fatias muito finas', '#Preposition #Noun #Adverb #Adjective'],
    // .. but not these
    ['A igreja matriz fica longe', '#Determiner #Noun #Noun #Verb #Adverb'],
    ['O peixe espada é caro', '#Determiner #Noun #Noun #Copula #Adjective'],
    ['A menina chora muito', '#Determiner #Noun #Verb #Adverb'],
    ['Vou regular o relógio', '#Verb #Infinitive #Determiner #Noun'],
  ])
  t.end()
})

test('nouns that are a verb-form too:', function (t) {
  testAll(t, [
    ['leite, ovos e farinha de trigo', '#Noun #Noun #Conjunction #Noun #Preposition #Noun'],
    ['na última fila', '#Preposition #Determiner #Adjective #Noun'],
    ['muitas curvas perigosas', '#Determiner #Noun #Adjective'],
    ['Ele estuda engenharia', '#Pronoun #Verb #Noun'],
    ['com tinta azul', '#Preposition #Noun #Adjective'],
    ['Ela fala com calma', '#Pronoun #Verb #Preposition #Noun'],
    ['Ela está calma', '#Pronoun #Copula #Adjective'],
    ['Ela mistura a farinha', '#Pronoun #Verb #Determiner #Noun'],
    ['Seco a loiça todos os dias', '#Verb #Determiner #Noun #Determiner #Determiner #Noun'],
    ['Eu junto as peças', '#Pronoun #Verb #Determiner #Noun'],
  ])
  t.end()
})

test('prepositions:', function (t) {
  testAll(t, [
    ['durante a noite', '#Preposition #Determiner #Noun'],
    ['contra a parede', '#Preposition #Determiner #Noun'],
    ['perante o juiz', '#Preposition #Determiner #Noun'],
    ['Chego a casa cedo', '#Verb #Preposition #Noun #Adverb'],
    ['vende carne a bom preço', '#Verb #Noun #Preposition #Adjective #Noun'],
    ['Ele está a pintar a parede', '#Pronoun #Auxiliary #Preposition #Infinitive #Determiner #Noun'],
    // .. and the article
    ['Ela comprou a casa', '#Pronoun #Verb #Determiner #Noun'],
    ['A senhora idosa pediu ajuda', '#Determiner #Noun #Adjective #Verb #Noun'],
    ['A senhora quer café?', '#Pronoun #Pronoun #Verb #Noun'],
  ])
  t.end()
})

test('a pronoun on a hyphen:', function (t) {
  testAll(t, [
    ['Ela guarda-a no roupeiro', '#Pronoun #Verb #Pronoun #Preposition #Determiner #Noun'],
    ['cortou-a ao meio', '#Verb #Pronoun #Preposition #Determiner #Noun'],
    ['Ela conta-me tudo', '#Pronoun #Verb #Pronoun .'],
    ['Vende-se casa', '#Verb #Pronoun #Noun'],
  ])
  t.end()
})

test('a relative pronoun:', function (t) {
  testAll(t, [
    ['O livro que comprei é bom', '#Determiner #Noun #Pronoun #Verb #Copula #Adjective'],
    ['A chaleira elétrica que comprámos', '#Determiner #Noun #Adjective #Pronoun #Verb'],
    ['A senhora que mora ao lado', '#Determiner #Noun #Pronoun #Verb #Preposition #Determiner #Noun'],
    ['Assustou o cão, que se escondeu', '#Verb #Determiner #Noun #Pronoun #Pronoun #Verb'],
    // .. and the conjunction
    ['Ele disse ao professor que o livro era bom', '#Pronoun #Verb #Preposition #Determiner #Noun #Conjunction #Determiner #Noun #Copula #Adjective'],
    ['Ela tem mais livros que o irmão', '#Pronoun #Verb #Adverb #Noun #Conjunction #Determiner #Noun'],
    ['Tenho a certeza que ele vem', '#Verb #Determiner #Noun #Conjunction #Pronoun #Verb'],
    ['É melhor que tu venhas', '#Copula #Adjective #Conjunction #Pronoun #Verb'],
  ])
  t.end()
})

test('a verb, where a clause begins:', function (t) {
  testAll(t, [
    ['Quando chego a casa, tiro logo os sapatos', '#Conjunction #Verb #Preposition #Noun #Verb #Adverb #Determiner #Noun'],
    ['Quando trabalho, não ouço música', '#Conjunction #Verb #Negative #Verb #Noun'],
    ['A empresa onde trabalho vai fechar', '#Determiner #Noun #Conjunction #Verb #Verb #Verb'],
    ['O comboio para o Porto parte da estação', '#Determiner #Noun #Preposition #Determiner #Noun #Verb #Preposition #Determiner #Noun'],
    ['Ela tem noventa anos e ainda cozinha sozinha', '#Pronoun #Verb #Value #Noun #Conjunction #Adverb #Verb #Adjective'],
    ['Ela lava a roupa e limpa a casa', '#Pronoun #Verb #Determiner #Noun #Conjunction #Verb #Determiner #Noun'],
    ['Se juntas muita farinha, a massa fica dura', '#Conjunction #Verb #Determiner #Noun #Determiner #Noun #Verb #Adjective'],
    ['O relógio que queres comprar é caro', '#Determiner #Noun #Pronoun #Verb #Infinitive #Copula #Adjective'],
    // .. and where it does not
    ['Tem uma sala e cozinha grande', '#Verb #Determiner #Noun #Conjunction #Noun #Adjective'],
    ['Que conta é esta?', '#QuestionWord #Noun #Copula #Pronoun'],
    ['Não sei se o João vem', '#Negative #Verb #Conjunction #Determiner #Noun #Verb'],
    ['Ele levanta-se cedo', '#Pronoun #Verb #Reflexive #Adverb'],
  ])
  t.end()
})

test('quantities, and small words:', function (t) {
  testAll(t, [
    ['com muito cuidado', '#Preposition #Determiner #Noun'],
    ['Bebe bastante água', '#Verb #Determiner #Noun'],
    ['Ela é bastante alta', '#Pronoun #Copula #Adverb #Adjective'],
    ['para o outro quarto', '#Preposition #Determiner #Determiner #Noun'],
    ['até à outra margem', '#Preposition #Preposition #Determiner #Determiner #Noun'],
    ['O bolo estava mesmo delicioso', '#Determiner #Noun #Copula #Adverb #Adjective'],
    ['É o mesmo carro', '#Copula #Determiner #Adjective #Noun'],
    ['Eles falam alemão e francês', '#Pronoun #Verb #Noun #Conjunction #Noun'],
    ['Quero aprender japonês', '#Verb #Infinitive #Noun'],
    ['A sobremesa é gelado de morango', '#Determiner #Noun #Copula #Noun #Preposition #Noun'],
    ['O bolo é feito de chocolate', '#Determiner #Noun #Copula #Adjective #Preposition #Noun'],
    ['Estou constipado', '#Copula #Adjective'],
  ])
  t.end()
})

test('a verb that follows a relative clause, or another verb:', function (t) {
  testAll(t, [
    ['O carro que comprei gasta muito', '#Determiner #Noun #Pronoun #Verb #Verb #Adverb'],
    ['O hotel onde ficámos tinha uma vista bonita', '#Determiner #Noun #Conjunction #Verb #Verb #Determiner #Noun #Adjective'],
    ['Ela comprou fatias de bolo', '#Pronoun #Verb #Noun #Preposition #Noun'],
    ['Ele usa cola branca', '#Pronoun #Verb #Noun #Adjective'],
    ['Ela disse vem cá', '#Pronoun #Verb #Verb #Adverb'],
  ])
  t.end()
})

test('the progressive is one verb-phrase:', function (t) {
  t.deepEqual(nlp('Ele está a pintar a parede').verbs().out('array'), ['está a pintar'], here + 'está a pintar')
  t.deepEqual(nlp('Ele começou a correr').verbs().out('array'), ['começou', 'correr'], here + 'começou a correr')
  t.end()
})

test('small words are not adjectives:', function (t) {
  testAll(t, [
    ['As crianças brincam no pátio enquanto a mãe prepara o lanche', '#Determiner #Noun #Verb #Preposition #Determiner #Noun #Conjunction #Determiner #Noun #Verb #Determiner #Noun'],
    ['Ele fala muito, contudo trabalha pouco', '#Pronoun #Verb #Adverb #Conjunction #Verb #Adverb'],
    ['Ele ficou em casa, portanto não viu o jogo', '#Pronoun #Verb #Preposition #Noun #Conjunction #Negative #Verb #Determiner #Noun'],
    ['Após o jantar, saímos', '#Preposition #Determiner #Noun #Verb'],
    ['Ele jamais mente', '#Pronoun #Negative #Verb'],
    ['Ela nunca canta', '#Pronoun #Negative #Verb'],
    ['Alguém bateu à porta', '#Pronoun #Verb #Preposition #Determiner #Noun'],
    ['Ninguém sabe tudo', '#Pronoun #Verb #Pronoun'],
    ['Ele disse algo estranho', '#Pronoun #Verb #Pronoun #Adjective'],
    // .. and an unknown word that is one
    ['Ele limpou o salão paroquial', '#Pronoun #Verb #Determiner #Noun #Adjective'],
    ['As encostas rochosas são altas', '#Determiner #Noun #Adjective #Copula #Adjective'],
  ])
  t.end()
})

test('a senhora is a lady, too:', function (t) {
  testAll(t, [
    ['A senhora pediu ajuda', '#Determiner #Noun #Verb #Noun'],
    ['O senhor chegou ontem', '#Determiner #Noun #Verb #Date'],
    // .. and where she is spoken to
    ['A senhora quer café?', '#Pronoun #Pronoun #Verb #Noun'],
    ['A senhora pode entrar', '#Pronoun #Pronoun #Verb #Verb'],
    ['A senhora pediu ajuda?', '#Pronoun #Pronoun #Verb #Noun'],
  ])
  t.end()
})
