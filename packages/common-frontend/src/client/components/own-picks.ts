import type { ProblemId } from 'schemas';
import type { AdminProblemSearchResultDto, OwnProblemDto } from '../dto/TeamStateDto';

/** What a teacher's picks become in their relay (#573): their own problems as
 *  they are, each organisers' one as the teacher's copy of it, asked for in
 *  the picks' order. A copy is written when it is asked for, whether or not
 *  the relay is saved, and the next search shows it in place of its source.
 *  A pick refused, or one already in the relay as its copy, is left out;
 *  `errors` say why the refused ones are. A failed request stops the rest,
 *  and is thrown. */
export async function ownPicks(
  picked: readonly AdminProblemSearchResultDto[],
  inRelay: ReadonlySet<ProblemId>,
  ownProblem: (copyOf: ProblemId) => Promise<OwnProblemDto>,
): Promise<{ picked: AdminProblemSearchResultDto[], errors: string[] }> {
  const result: AdminProblemSearchResultDto[] = [];
  const errors: string[] = [];
  for (const each of picked) {
    if (each.owner !== 'organisers') {
      result.push(each);
      continue;
    }
    const own = await ownProblem(each.problem.id);
    if (own.problem === undefined) {
      errors.push(...own.errors);
      continue;
    }
    result.push({ problem: own.problem, storedIn: 'database', uses: [], owner: 'own' });
  }
  const seen = new Set(inRelay);
  return {
    picked: result.filter(({ problem }) => {
      if (seen.has(problem.id)) return false;
      seen.add(problem.id);
      return true;
    }),
    errors,
  };
}
