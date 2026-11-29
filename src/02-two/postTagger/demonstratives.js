// 'este', 'essa', 'aqueles' are pronouns - 'este é meu'
// but before a noun, they are determiners - 'este livro', 'naquela casa', 'esses dois carros'
const demonstratives = new Set('este,esta,estes,estas,esse,essa,esses,essas,aquele,aquela,aqueles,aquelas'.split(','))

const isNoun = (term) => term && term.tags.has('Noun') && !term.tags.has('Pronoun')
// words that may sit between the determiner and its noun - 'este meu velho amigo'
const isBetween = (term) => term && ['Adjective', 'Value', 'Possessive'].some((tag) => term.tags.has(tag))

const tagDemonstratives = function (view) {
  const world = view.world
  view.docs.forEach((terms) => {
    terms.forEach((term, i) => {
      // 'neste' is 'em' + 'este'
      const str = term.implicit || term.normal
      if (!demonstratives.has(str) || term.tags.has('Determiner')) {
        return
      }
      let n = i + 1
      while (isBetween(terms[n]) && n < i + 3) {
        n += 1
      }
      // 'este meu' has no noun, but 'este meu livro' does
      if (isNoun(terms[n]) || (n > i + 1 && isNoun(terms[n - 1]) && !terms[n - 1].tags.has('Possessive'))) {
        term.tags.clear()
        world.methods.one.setTag([term], 'Determiner', world, false, 'demonstrative-noun')
      }
    })
  })
}
export default tagDemonstratives
