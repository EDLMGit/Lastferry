import { type State } from '../game/rules';
import { nodeName, type Level } from '../levels/level';
import { escapeLabel } from './cove-ui';

// Two hulls and their line, also used beside a passage's turning restriction.
export const towMark = '<svg class="tow-mark" viewBox="0 0 36 18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9h10l-2 4H5zM12 9q3 3 6-1m1-1h15l-4 6h-8zM23 7V4h6v3"/></svg>';

export function skiffStatus(s: State, l: Level) {
  const k = s.skiff;
  if (!k) return '';
  if (k.status === 'delivered') return 'Skiff safe at Harbor';
  return k.status === 'attached' ? 'Skiff in tow' : 'Skiff at ' + nodeName(k.nodeId, l);
}

export function towForecast(s: State, l: Level) {
  if (!s.skiff) return '';
  const k = s.skiff;
  const berth = l.piers.find(p => p.nodeId === k.nodeId);
  const due = k.status === 'moored' && l.rules.tide.rises.find(r => r.afterTurn > s.turn && berth && r.level >= berth.elevation);
  const narrow = l.edges.filter(edge => edge.towBlocked)
    .map(edge => edge.nodes.map(node => escapeLabel(nodeName(node, l))).join(' ↔ '));
  return `<section class="tow-forecast"><h3>${towMark} Nell’s skiff</h3>
    <p>${escapeLabel(skiffStatus(s, l))}.${due ? ' Collect the line before the cleat goes under after action ' + due.afterTurn + '.' : ''}</p>
    <p>The skiff needs a dry cleat to attach or moor. It uses no deck spaces. These passages are too tight for both hulls:</p>
    <ul>${narrow.map(name => '<li>' + name + '</li>').join('')}</ul></section>`;
}
