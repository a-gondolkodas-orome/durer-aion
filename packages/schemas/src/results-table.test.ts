import type { CompetitionMetadata } from './competition';
import { resultsTable } from './results-table';

it('writes admin.py\'s columns, a dash for a match not started', () => {
  const metadata: CompetitionMetadata = { kind: 'competition', edition: 20, round: 'online', category: 'C' };

  expect(resultsTable({ id: 'c', metadata }, [
    { teamName: 'Zoli', joinCode: '2', relay: { points: 3, problemPoints: [3, 0] } },
    { teamName: 'Ábel', joinCode: '1', strategy: { points: 9 } },
  ])).toBe([
    'login\tteam\tcompetition\tcategory\tstrategy\trelay\trelay_1\trelay_2',
    '1\tÁbel\t20 online C\tC\t9\t-\t\t',
    '2\tZoli\t20 online C\tC\t-\t3\t3\t0',
    '',
  ].join('\n'));
});
