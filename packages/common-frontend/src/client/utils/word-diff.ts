export interface DiffPart {
  kind: 'same' | 'removed' | 'added';
  text: string;
}

/// Beyond this many table cells, the middle that differs is shown as removed
/// whole and added whole: a problem text is far below it.
const MAX_CELLS = 1_000_000;

/// The words and the whitespace between them, each a token of its own, so a
/// changed line break shows too.
const tokens = (text: string) => text.split(/(\s+)/).filter(token => token !== '');

/// `before` turned into `after` word by word, by the longest common
/// subsequence of their tokens; adjacent parts of a kind are merged.
export function wordDiff(before: string, after: string): DiffPart[] {
  const a = tokens(before);
  const b = tokens(after);
  // A typo fix leaves most of the text alone: only the middle is compared.
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let end = 0;
  while (end < a.length - start && end < b.length - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end++;
  const x = a.slice(start, a.length - end);
  const y = b.slice(start, b.length - end);

  const middle: DiffPart[] = [];
  if (x.length * y.length > MAX_CELLS) {
    middle.push(...x.map(text => ({ kind: 'removed' as const, text })), ...y.map(text => ({ kind: 'added' as const, text })));
  } else {
    // lcs[i][j]: the common subsequence's length of x from i and y from j.
    const lcs = Array.from({ length: x.length + 1 }, () => new Array<number>(y.length + 1).fill(0));
    for (let i = x.length - 1; i >= 0; i--) {
      for (let j = y.length - 1; j >= 0; j--) {
        lcs[i][j] = x[i] === y[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
      }
    }
    let i = 0;
    let j = 0;
    while (i < x.length || j < y.length) {
      if (i < x.length && j < y.length && x[i] === y[j]) {
        middle.push({ kind: 'same', text: x[i] }); i++; j++;
      } else if (i < x.length && (j === y.length || lcs[i + 1][j] >= lcs[i][j + 1])) {
        middle.push({ kind: 'removed', text: x[i] }); i++;
      } else {
        middle.push({ kind: 'added', text: y[j] }); j++;
      }
    }
  }

  const parts: DiffPart[] = [];
  for (const part of [
    { kind: 'same' as const, text: a.slice(0, start).join('') },
    ...middle,
    { kind: 'same' as const, text: a.slice(a.length - end).join('') },
  ]) {
    const last = parts.at(-1);
    if (part.text === '') continue;
    if (last?.kind === part.kind) last.text += part.text;
    else parts.push({ ...part });
  }
  return parts;
}
