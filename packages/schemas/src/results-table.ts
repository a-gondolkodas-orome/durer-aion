import type { CompetitionConfig } from './competition';
import { teamTableCell } from './team-table';

/** What a team scored in one competition; a match it did not start is left out. */
export interface TeamResult {
  teamName: string;
  joinCode: string;
  relay?: {
    points: number;
    /** Of each problem done with, as the live state's `previousPoints`. */
    problemPoints: readonly number[];
  };
  strategy?: { points: number };
}

/** A competition's results in the columns of `scripts/admin.py`, for the admin
 * page's download and the backup round's: the same sheet takes any of them. */
export function resultsTable({ id, metadata }: Pick<CompetitionConfig, 'id' | 'metadata'>, results: readonly TeamResult[]): string {
  const [title, category] = metadata.kind === 'competition'
    ? [`${metadata.edition} ${metadata.round} ${metadata.category}`, metadata.category]
    : [metadata.label.hu ?? metadata.label.en ?? id, ''];
  const columns = Math.max(0, ...results.map(({ relay }) => relay?.problemPoints.length ?? 0));
  const rows = [...results]
    .sort((a, b) => a.teamName.localeCompare(b.teamName, 'hu') || a.joinCode.localeCompare(b.joinCode))
    .map(({ joinCode, teamName, strategy, relay }) => [
      joinCode, teamName, title, category, String(strategy?.points ?? '-'), String(relay?.points ?? '-'),
      ...Array.from({ length: columns }, (_, i) => String(relay?.problemPoints[i] ?? '')),
    ]);
  const header = ['login', 'team', 'competition', 'category', 'strategy', 'relay', ...Array.from({ length: columns }, (_, i) => `relay_${i + 1}`)];
  return `${[header, ...rows].map(row => row.map(teamTableCell).join('\t')).join('\n')}\n`;
}

/** The name a competition's results are saved under. */
export function resultsFileName(competitionId: string): string {
  return `durer-results-${new Date().getFullYear()}-${competitionId}.tsv`;
}
