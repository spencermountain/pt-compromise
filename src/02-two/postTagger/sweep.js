import pipeline from './matches.js'
let steps = null

// turn each list of rules into a net, only once
const compile = function (world) {
  return pipeline.map(step => (typeof step === 'function' ? step : world.methods.one.buildNet(step, world)))
}

// run our rules, in ./matches.js
const sweep = function (view) {
  const { world, docs } = view
  const { methods } = world
  steps = steps || compile(world)
  steps.forEach(step => {
    // our hand-written steps
    if (typeof step === 'function') {
      step(view)
      return
    }
    // find all the matches of this net, then tag them
    const found = methods.one.bulkMatch(docs, step, methods)
    methods.one.bulkTagger(found, docs, world)
  })
  view.uncache()
  return view
}
export default sweep
