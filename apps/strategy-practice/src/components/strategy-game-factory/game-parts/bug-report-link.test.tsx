// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { BugReportLink } from './bug-report-link';

// The page answer the form gets from the link rendered at `path`.
const pageAnswerAt = (path: string) => {
  render(<MemoryRouter initialEntries={[path]}><BugReportLink /></MemoryRouter>);
  const href = screen.getByRole('link').getAttribute('href')!;
  const params = new URL(href).searchParams;
  expect(params.get('usp')).toBe('pp_url');
  const [answer] = [...params].filter(([key]) => key.startsWith('entry.')).map(([, value]) => value);
  return answer;
};

describe('BugReportLink', () => {
  it('reports the game, its variant and the language as a link to the page', () => {
    expect(pageAnswerAt('/game/ChessRook?variant=big&lang=en'))
      .toBe(`${window.location.origin}${window.location.pathname}#/game/ChessRook?variant=big&lang=en`);
  });

  it('reports a game on its default variant without a variant param', () => {
    expect(pageAnswerAt('/game/ChessRook')).toMatch(/#\/game\/ChessRook$/);
  });
});
