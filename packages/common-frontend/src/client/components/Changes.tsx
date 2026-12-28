import { Box, Typography } from '@mui/material';
import { Stack } from '@mui/system';
import { type DiffPart, wordDiff } from '../utils/word-diff';
import { BORDER, DANGER, MUTED } from './adminStyles';
import { Card } from './EditPageParts';

// Two versions of a problem or a competition, field by field: what a save
// changes, and how the code's copy differs from the database's.

export interface Change {
  name: string;
  before: string;
  after: string;
  /// Prose, shown as a word diff.
  text: boolean;
}

/// How the code's copy differs from the database's, which is the one served:
/// `changes` from the code's to the database's.
export function CodeVersion({ title, changes }: { title: string, changes: Change[] }) {
  return (
    <Card title={title}>
      <Typography sx={{ fontSize: '14px' }}>
        {changes.length === 0
          ? 'A két változat megegyezik. Az adatbázisbeli az érvényes, így a kód későbbi javításai nem jutnak el ide, amíg vissza nem állítod.'
          : 'A két változat eltér, és az adatbázisbeli az érvényes. Vezesd át a kódba, vagy állítsd vissza a kódban lévőt.'}
      </Typography>
      {changes.length > 0 && <Changes changes={changes} before="A kódban" after="Az adatbázisban"/>}
    </Card>
  );
}

/// Each changed field's two versions side by side, headed `before` and `after`.
export function Changes(props: { changes: Change[], before: string, after: string }) {
  return (
    <Box component="dl" sx={{ margin: 0 }}>
      {props.changes.map(({ name, before, after, text }) => {
        // A text added or taken away whole is plain: there is nothing to compare it with.
        const diff = text && before !== '' && after !== '' ? wordDiff(before, after) : undefined;
        return <Stack key={name} sx={{ gap: '6px', padding: '8px 0', fontSize: '14px', borderBottom: `1px solid ${BORDER}`,
          '&:last-child': { borderBottom: 0 } }}>
          <Box component="dt" sx={{ color: MUTED, fontSize: '13px' }}>{name}</Box>
          <Box component="dd" sx={{ margin: 0, display: 'grid', gap: '12px',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' } }}>
            <Box sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}><Box component="span" sx={{ color: MUTED }}>{props.before}: </Box>
              {before === '' ? '(nincs)' : diff === undefined ? before : <DiffSide parts={diff} side="removed"/>}</Box>
            <Box sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}><Box component="span" sx={{ color: MUTED }}>{props.after}: </Box>
              {after === '' ? '(nincs)' : diff === undefined ? after : <DiffSide parts={diff} side="added"/>}</Box>
          </Box>
        </Stack>;
      })}
    </Box>
  );
}

const DIFF_STYLE = {
  removed: { component: 'del', color: DANGER, backgroundColor: '#fde7e7' },
  added: { component: 'ins', color: '#1b5e20', backgroundColor: '#e8f5e9' },
} as const;

/// One side of a word diff: the words in common, and those only on this side
/// coloured, red where removed and green where added.
function DiffSide({ parts, side }: { parts: DiffPart[], side: 'removed' | 'added' }) {
  const { component, ...colours } = DIFF_STYLE[side];
  return parts.filter(part => part.kind !== (side === 'removed' ? 'added' : 'removed')).map((part, index) =>
    part.kind === 'same' ? <span key={index}>{part.text}</span>
      : <Box key={index} component={component} sx={{ ...colours, textDecoration: 'none', borderRadius: '2px' }}>{part.text}</Box>);
}
