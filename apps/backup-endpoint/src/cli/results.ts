import { teamTableCell, type CompetitionConfig } from 'schemas';
import type { MatchScore, RelayScore } from './scoring.ts';

export interface TeamResult {
  teamName: string;
  joinCode: string;
  relay?: RelayScore;
  strategy?: MatchScore;
}

/** A competition's results in the columns of `scripts/admin.py`, which writes
 * the live round's: the same sheet takes either. */
export function resultsTable({ id, metadata }: CompetitionConfig, results: readonly TeamResult[]): string {
  const [title, category] = metadata.kind === 'competition'
    ? [`${metadata.edition} ${metadata.round} ${metadata.category}`, metadata.category]
    : [metadata.label.hu ?? metadata.label.en ?? id, ''];
  const columns = Math.max(0, ...results.map(({ relay }) => relay?.problemPoints.length ?? 0));
  const rows = results
    .toSorted((a, b) => a.teamName.localeCompare(b.teamName, 'hu') || a.joinCode.localeCompare(b.joinCode))
    .map(({ joinCode, teamName, strategy, relay }) => [
      joinCode, teamName, title, category, String(strategy?.points ?? '-'), String(relay?.points ?? '-'),
      ...Array.from({ length: columns }, (_, i) => String(relay?.problemPoints[i] ?? '')),
    ]);
  const header = ['login', 'team', 'competition', 'category', 'strategy', 'relay', ...Array.from({ length: columns }, (_, i) => `relay_${i + 1}`)];
  return `${[header, ...rows].map(row => row.map(teamTableCell).join('\t')).join('\n')}\n`;
}
