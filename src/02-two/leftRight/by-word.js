// rules for one word, by the word or tag on either side of it.
// '_' is our word - '#Determiner _ -> #Noun' means 'after a Determiner, tag this as a Noun'
// the syntax is in ./README.md
export default {
  // '[se] eu fosse' - conditional-if, not the reflexive pronoun
  se: ['_ (eu|tu|ele|ela|nós|vós|você|vocês|eles|elas) -> #Conjunction'],
  // 'o [quarto]' is the room, not the fourth
  quarto: ['#Determiner _ -> #Noun'],
  quartos: ['#Determiner _ -> #Plural'],

  // ==set phrases==
  // 'de [novo]', 'de [repente]' - but 'um carro novo'
  'novo|repente': ['de _ -> #Adverb'],
  // 'em [geral]'
  geral: ['em _ -> #Adverb'],
  // '[apesar] de tudo', '[apesar] da chuva'
  apesar: ['_ de -> #Preposition'],
  // '[a] fim de ajudar'
  a: ['_ fim -> #Preposition'],

  // ==a word that is a noun, after its article==
  // 'o [meio] do caminho', 'no [meio] da rua' - but 'meio cansado', and 'um meio' is a half
  meio: ['o _ -> #Noun'],

  // ==a word that is a verb, after its pronoun==
  // 'eu [como] pão' - but 'como você está?'
  como: ['eu _ -> #Verb | #PresentTense | #FirstPerson'],
  // 'ele se [para]', 'não [para] de chover' - but 'não é para mim'
  para: ['se _ -> #Verb | #PresentTense', 'não _ de -> #Verb | #PresentTense'],

  // 'está [ali]', 'por [ali]' - not the name
  ali: ['(#Verb|#Preposition) _ -> !#ProperNoun | #Adverb'],
  // 'não sei o [porquê]'
  porquê: ['(o|um) _ -> #Noun'],
}
