import type { OpenPackDefinition } from '../../packaging-format/src';

export function isShellPanel(panel: OpenPackDefinition['panels'][number]) {
  return /^panel:(body:\d+|base(?::positive-z)?|front|back|left|right)$/.test(panel.id);
}

export function closureKind(definition: OpenPackDefinition): 'open-top' | 'open-ended' | 'closed-design' {
  if (definition.category === 'sleeve') return 'open-ended';
  if (definition.category === 'tray' || (definition.metadata.templateId ?? definition.id).includes('fefco-0200')) return 'open-top';
  return 'closed-design';
}

export function foldCompletionLabel(definition: OpenPackDefinition) {
  const kind = closureKind(definition);
  if(definition.panels.some(p=>p.holes?.length))return '100% folded · window opening';
  return kind === 'open-top' ? '100% folded · open top' : kind === 'open-ended' ? '100% folded · open ends' : '100% folded · closure pose';
}
