import type { Problem } from 'schemas';
import { Op } from 'sequelize';
import type { ContentSources } from './database_sources';
import { competitionsAsStored, storedInOf } from './database_sources';
import { type ProblemUse, problemUses, type StoredIn } from './competition_view';
import { CompetitionModel, ProblemModel } from './model';
import { copyIdFor } from './problem_copy';

// The relay editor's picker: every problem held, the database's and the
// code's, found by id, slug or wording, or by a competition whose relay uses
// them, to add to another relay by id. One held in code is added as it is,
// read-only; the relay editor's copy makes an editable one in the database.
//
// A writer other than the organisers (#573) searches its own problems and the
// organisers', never another writer's, and so sees the competitions of both
// alike: as a filter, and as the uses of a problem.

export interface ProblemSearchResult {
  problem: Problem;
  storedIn: StoredIn;
  /** Every use of the problem, in-code and database competitions alike; for
   *  a writer other than the organisers, those its own competitions and the
   *  organisers' make (`hiddenCompetitions`). */
  uses: ProblemUse[];
  /** Whose the problem is, told to a writer other than the organisers only. */
  owner?: ProblemOwner;
}

/** Whose a problem is, as a writer other than the organisers sees it: its own,
 *  or the organisers', which it uses as its own copy (`ownProblemFor`). */
export type ProblemOwner = 'own' | 'organisers';

export interface ProblemSearchView {
  problems: ProblemSearchResult[];
  /** More problems match than `PROBLEM_SEARCH_LIMIT`: the search is to be narrowed. */
  truncated: boolean;
}

export const PROBLEM_SEARCH_LIMIT = 50;

/** Which problems a search is among: those the database holds, a copy of one
 *  the code holds included, or those only the code holds. */
export type SearchedStorage = 'database' | 'code';

/** The competitions `viewer` does not see: those a writer other than it and
 *  the organisers wrote. Everyone sees the organisers'. */
export async function hiddenCompetitions(viewer: string): Promise<Set<string>> {
  const written = await CompetitionModel.findAll({ attributes: ['id', 'createdBy'], where: { createdBy: { [Op.ne]: null } } });
  return new Set(written.filter(({ createdBy }) => createdBy !== viewer).map(({ id }) => id));
}

/** The competitions `viewer` sees, null for the organisers, who see all: in
 *  the picker's filter, and as a problem's uses. */
export async function competitionsSeenBy(
  sources: Pick<ContentSources, 'competitions' | 'archived'>, viewer: string | null,
) {
  const all = await competitionsAsStored(sources);
  if (viewer === null) return all;
  const hidden = await hiddenCompetitions(viewer);
  return all.filter(({ id }) => !hidden.has(id));
}

const slugOf = (id: string) => id.split('--').slice(1).join('--');

/** Lower case without accents: a slug has none, and `paros` is to find `páros`. */
const folded = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** `text`, already folded, as a slug writes it: a problem named "Két kör" is
 *  stored as `ket-kor` alone, and is to be found by its name. */
const asSlug = (text: string) => text.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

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
 *  ignoring case and accents, and in the id's slug what parts its words, with
 *  `stored` among those stored so only, and, with `competition`, which that competition's relay uses: in its relay's order
 *  then, by slug otherwise. Everything as stored, unvalidated, as the problem
 *  editor reads it: the competition's save says what a broken one breaks.
 *  Undefined for a competition no one holds.
 *
 *  `viewer` is who searches, null for the organisers. Any other sees its own
 *  problems, first, and the organisers', with `owner` among those whose they
 *  are only; an organiser problem it has copied appears once, as the copy;
 *  `competition` is one of its own, and the uses are its own competitions'. */
export async function searchProblems(
  { q = '', competition, stored: storage, owner: ownerWanted }:
    { q?: string, competition?: string, stored?: SearchedStorage, owner?: ProblemOwner },
  sources: Pick<ContentSources, 'competitions' | 'problems' | 'archived'>,
  viewer: string | null,
): Promise<ProblemSearchView | undefined> {
  const visible = await competitionsSeenBy(sources, viewer);
  const filtered = competition === undefined ? undefined : visible.find(({ id }) => id === competition);
  if (competition !== undefined && filtered === undefined) return undefined;
  const uses = problemUses(visible);
  const needle = folded(q.trim());
  // `--` parts an id, so a query with one is a piece of an id, not a name.
  const slugNeedle = needle.includes('--') ? '' : asSlug(needle);
  // A relay's place for each problem, and for the viewer's copy of one the
  // place of its source, which the copy appears in place of.
  const positions = new Map<string, number>();
  filtered?.relay?.problems.forEach(({ problemId }, index) => {
    if (!positions.has(problemId)) positions.set(problemId, index + 1);
  });
  if (viewer !== null) {
    for (const [problemId, position] of [...positions]) {
      const copy = copyIdFor(viewer, problemId);
      if (!positions.has(copy)) positions.set(copy, position);
    }
  }
  const order = (id: string) => positions.get(id);

  const rows = (await ProblemModel.findAll({
    ...viewer === null ? {} : { where: { [Op.or]: [{ createdBy: viewer }, { createdBy: null }] } },
    order: [['id', 'ASC']],
  })).filter(({ id }) => !sources.archived.has(id));
  const stored = new Set(rows.map(({ id }) => id));
  const own = new Set(rows.filter(row => viewer !== null && row.createdBy === viewer).map(({ id }) => id));
  const ownerOf = (id: string): ProblemOwner => own.has(id) ? 'own' : 'organisers';
  // The database's copy of an id the code holds too is the one served.
  const candidates: { id: string, body: object, row?: ProblemModel }[] = [
    ...storage === 'code' ? [] : rows.map(row => ({ id: row.id, body: row.body, row })),
    ...storage === 'database' ? [] : [...sources.problems.values()].filter(({ id }) => !stored.has(id))
      .map(problem => ({ id: problem.id, body: problem })),
  ];
  const found = candidates
    .filter(({ id }) => viewer === null || own.has(id) || !own.has(copyIdFor(viewer, id)))
    .filter(({ id }) => viewer === null || ownerWanted === undefined || ownerOf(id) === ownerWanted)
    .filter(row => searchedText(row).some(text => folded(text).includes(needle))
      || (slugNeedle !== '' && slugOf(row.id).includes(slugNeedle)))
    .filter(({ id }) => competition === undefined || order(id) !== undefined)
    .sort((a, b) => competition === undefined
      ? Number(!own.has(a.id)) - Number(!own.has(b.id))
        || slugOf(a.id).localeCompare(slugOf(b.id)) || a.id.localeCompare(b.id)
      : (order(a.id) ?? 0) - (order(b.id) ?? 0));
  return {
    problems: found.slice(0, PROBLEM_SEARCH_LIMIT).map(({ id, body, row }) => ({
      problem: { ...body as Problem, id }, storedIn: sources.archived.has(id) ? 'archive' : storedInOf(sources.problems.get(id), row),
      uses: uses.get(id) ?? [],
      ...viewer === null ? {} : { owner: ownerOf(id) },
    })),
    truncated: found.length > PROBLEM_SEARCH_LIMIT,
  };
}
