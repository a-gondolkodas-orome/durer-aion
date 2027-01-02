import { createHash } from 'node:crypto';
import type { Problem } from 'schemas';
import { validateProblem } from 'schemas';
import type { TeamsRepository } from './db';
import type { ContentSources } from './database_sources';
import { servedRow } from './database_sources';
import { mayChange } from './competition_edit';
import { ProblemModel } from './model';

// A writer other than the organisers uses an organiser's problem only as its
// own copy (#573): an organiser's edit, or a deploy, then never changes that
// writer's relay, and no such relay keeps an organiser's problem from being
// deleted. A copy does not follow later fixes to its source.

const ID_ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyz';

/** The id of `createdBy`'s copy of `sourceId`: its random part derived from
 *  the pair, so one writer has one copy of a source, which the primary key
 *  holds to, and the source's slug kept. Which source a copy is of is read
 *  back from the id alone: no column says it. */
export function copyIdFor(createdBy: string, sourceId: string): string {
  const digest = createHash('sha256').update(`${createdBy}\n${sourceId}`).digest();
  const random = [...digest.subarray(0, 10)].map(byte => ID_ALPHABET[byte % ID_ALPHABET.length]).join('');
  return `${random}--${sourceId.split('--').slice(1).join('--')}`;
}

/** What `ownProblemFor` did: the writer's problem standing for the source, or
 *  why there is none, one Hungarian line each. */
export interface OwnProblemReport {
  problem?: Problem;
  created: boolean;
  errors: string[];
}

/** The problem `createdBy` uses in place of `sourceId`: the source itself if
 *  it is `createdBy`'s, else `createdBy`'s copy of it, written now if it is
 *  not yet. Undefined for a source no one holds, or one another writer than
 *  the organisers wrote, which is answered as no one's (`notYoursError`).
 *  `createdBy` is never the organisers, who name any of theirs as it is. */
export async function ownProblemFor(
  teams: TeamsRepository, sourceId: string, sources: Pick<ContentSources, 'problems' | 'archived'>, createdBy: string,
): Promise<OwnProblemReport | undefined> {
  return await teams.sequelize.transaction(async (transaction) => {
    // The database's copy of an id the code holds too is the one served.
    const row = servedRow(sources, await ProblemModel.findByPk(sourceId, { transaction }));
    const source = row === null ? sources.problems.get(sourceId) : { ...row.body, id: sourceId };
    const owner = row?.createdBy ?? null;
    if (source === undefined || !(owner === null || mayChange(owner, createdBy))) return undefined;
    if (owner !== null) return { problem: source, created: false, errors: [] };

    const id = copyIdFor(createdBy, sourceId);
    const copy = await ProblemModel.findByPk(id, { transaction });
    if (copy !== null) {
      // An id derived for another writer is no copy of this one's; a clash is
      // as unlikely as two random ids meeting, and is refused as one.
      if (copy.createdBy !== createdBy) return { created: false, errors: [`feladat ${id}: ez az azonosító már foglalt`] };
      return { problem: { ...copy.body, id }, created: false, errors: [] };
    }
    const problem: Problem = { ...source, id };
    const errors = validateProblem(problem);
    if (errors.length > 0) return { created: false, errors };
    const { id: copyId, ...body } = problem;
    await ProblemModel.create({ id: copyId, body, createdBy }, { transaction });
    return { problem, created: true, errors: [] };
  });
}
