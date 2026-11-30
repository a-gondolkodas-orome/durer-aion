import type { Problem } from 'schemas';
import type { ContentSources } from './database_sources';
import { competitionsAsStored, storedInOf } from './database_sources';
import { type ProblemUse, problemUses, type StoredIn } from './competition_view';
import { ProblemModel } from './model';

// The relay editor's picker: every problem held, the database's and the
// code's, found by id, slug or wording, or by a competition whose relay uses
// them, to add to another relay by id. One held in code is added as it is,
// read-only; the relay editor's copy makes an editable one in the database.

export interface ProblemSearchResult {
  problem: Problem;
  storedIn: StoredIn;
  /** Every use of the problem, in-code and database competitions alike. */
  uses: ProblemUse[];
}

export interface ProblemSearchView {
  problems: ProblemSearchResult[];
  /** More problems match than `PROBLEM_SEARCH_LIMIT`: the search is to be narrowed. */
  truncated: boolean;
}

export const PROBLEM_SEARCH_LIMIT = 50;

/** Which problems a search is among: those the database holds, a copy of one
 *  the code holds included, or those only the code holds. */
export type SearchedStorage = 'database' | 'code';

const slugOf = (id: string) => id.split('--').slice(1).join('--');

/** Lower case without accents: a slug has none, and `paros` is to find `páros`. */
const folded = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** What a search matches against: the id, and the problem's text in every
 *  language it has. Read defensively, as a stored body is unvalidated. */
function searchedText({ id, body }: { id: string, body: object }): string[] {
  const content: unknown = (body as Partial<Problem> | null)?.content;
  const texts = typeof content === 'object' && content !== null
    ? Object.values(content as Record<string, unknown>).map(block =>
      typeof block === 'object' && block !== null ? (block as { problemText?: unknown }).problemText : undefined)
    : [];
  return [id, ...texts.filter(text => typeof text === 'string')];
}

/** The problems, the database's and the code's, whose id or text, in any language, holds `q`,
 *  ignoring case and accents, with `stored` among those stored so only, and, with
 *  `competition`, which that competition's relay uses: in its relay's order
 *  then, by slug otherwise. Everything as stored, unvalidated, as the problem
 *  editor reads it: the competition's save says what a broken one breaks.
 *  Undefined for a competition no one holds. */
export async function searchProblems(
  { q = '', competition, stored: storage }: { q?: string, competition?: string, stored?: SearchedStorage },
  sources: Pick<ContentSources, 'competitions' | 'problems'>,
): Promise<ProblemSearchView | undefined> {
  const all = await competitionsAsStored(sources);
  if (competition !== undefined && !all.some(({ id }) => id === competition)) return undefined;
  const uses = problemUses(all);
  const needle = folded(q.trim());
  const order = (id: string) => uses.get(id)?.find(use => use.competitionId === competition)?.position;

  const rows = await ProblemModel.findAll({ order: [['id', 'ASC']] });
  const stored = new Set(rows.map(({ id }) => id));
  // The database's copy of an id the code holds too is the one served.
  const candidates: { id: string, body: object, row?: ProblemModel }[] = [
    ...storage === 'code' ? [] : rows.map(row => ({ id: row.id, body: row.body, row })),
    ...storage === 'database' ? [] : [...sources.problems.values()].filter(({ id }) => !stored.has(id))
      .map(problem => ({ id: problem.id, body: problem })),
  ];
  const found = candidates
    .filter(row => searchedText(row).some(text => folded(text).includes(needle)))
    .filter(({ id }) => competition === undefined || order(id) !== undefined)
    .sort((a, b) => competition === undefined
      ? slugOf(a.id).localeCompare(slugOf(b.id)) || a.id.localeCompare(b.id)
      : (order(a.id) ?? 0) - (order(b.id) ?? 0));
  return {
    problems: found.slice(0, PROBLEM_SEARCH_LIMIT).map(({ id, body, row }) => ({
      problem: { ...body as Problem, id }, storedIn: storedInOf(sources.problems.get(id), row),
      uses: uses.get(id) ?? [],
    })),
    truncated: found.length > PROBLEM_SEARCH_LIMIT,
  };
}
