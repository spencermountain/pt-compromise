// rules for any word that has this tag, by the word or tag on either side of it.
// '_' is our word - '_ #Copula -> #Noun' means 'before a Copula, tag this as a Noun'
// the syntax is in ./README.md
export default {
  '#Infinitive': [
    // [cantar] é bom
    '_ #Copula -> #Noun',
    // o [jantar]
    'o _ -> #Noun',
  ],
}
