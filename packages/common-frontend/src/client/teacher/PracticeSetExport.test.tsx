// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
// `toBeInTheDocument` and friends.
import '@testing-library/jest-dom';
import { SWRConfig } from 'swr';
import { AdminRepoProvider } from '../client-repo-context';
import type { AdminCompetitionDto } from '../dto/TeamStateDto';
import { MockClientRepository } from '../mock-client-repository';
import { download } from '../utils/download';
import { PracticeSetExport } from './PracticeSetExport';

vi.mock('../utils/download', () => ({ download: vi.fn() }));

const ID = 'tq1wniz55w--szakkor';
const PROBLEM = 'aaaaaaaaaa--sajat';
const metadata = { kind: 'other', label: { hu: 'Szakkör' } } as const;
const relay = { durationMinutes: 30, problems: [{ problemId: PROBLEM, points: 3 }] };
const content = { hu: { problemText: 'Mennyi $2+3$?' } };
const competition: AdminCompetitionDto = {
  id: ID, metadata, storedIn: 'database', startWindow: null, configStartWindow: null,
  competition: { id: ID, languages: ['hu'], metadata, relay },
  relayProblems: [{ problem: { id: PROBLEM, answer: 5, content }, points: 3, storedIn: 'database', uses: [] }],
  strategyGameIds: [], startedTeams: 0, createdBy: 'teacher:t1',
};

const renderFor = (data: AdminCompetitionDto) => {
  const repo = new MockClientRepository();
  const getCompetition = vi.spyOn(repo, 'getCompetition').mockResolvedValue(data);
  render(
    <AdminRepoProvider value={repo}>
      <SWRConfig value={{ provider: () => new Map() }}><PracticeSetExport competitionId={ID}/></SWRConfig>
    </AdminRepoProvider>,
  );
  return getCompetition;
};

test('downloads a teacher\'s competition, its problems with it, as a bundle', async () => {
  renderFor(competition);
  fireEvent.click(await screen.findByRole('button', { name: 'Feladatsor letöltése' }));

  const [fileName, text] = vi.mocked(download).mock.calls[0] ?? [];
  expect(fileName).toBe(`${ID}.json`);
  // The shape `readBundle` takes, ids as keys and in no body.
  expect(JSON.parse(text ?? '')).toStrictEqual({
    format: 'durer-competitions', version: 1,
    competitions: { [ID]: { languages: ['hu'], metadata, relay } },
    problems: { [PROBLEM]: { answer: 5, content } },
  });
});

test('is not on the page of an organisers\' competition', async () => {
  const getCompetition = renderFor({ ...competition, createdBy: null });
  await waitFor(() => { expect(getCompetition).toHaveBeenCalled(); });
  await getCompetition.mock.results[0]?.value;
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});
