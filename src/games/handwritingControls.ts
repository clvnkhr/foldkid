import type { html } from 'foldkit/html'
import { toyIcon } from './toyStage'

export const writingButton = <M>(
  h: ReturnType<typeof html<M>>, icon: 'previous' | 'next' | 'shuffle' | 'reset' | 'skip',
  label: string, message: M, className = 'btn btn-secondary', disabled = false,
) => h.button([
  h.Class(className), h.Key(icon), h.Type('button'), h.AriaLabel(label), h.Title(label),
  h.Disabled(disabled), h.OnClick(message),
], [toyIcon(h, icon)])
