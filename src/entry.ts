import { Runtime } from 'foldkit'

import { Message, Model, init, update, view } from './main'
import { subscriptions } from './subscriptions'

if (import.meta.env.MODE === 'voice-model') void import('./styles/voiceDiagnostics.css')

const program = Runtime.makeProgram({
  Model,
  init,
  update,
  view,
  subscriptions,
  container: document.getElementById('root'),
  devTools: {
    Message,
  },
})

Runtime.run(program)
