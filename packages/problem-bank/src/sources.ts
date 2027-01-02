import type {
  CompetitionConfig,
  CompetitionId,
  CompetitionSource,
  Problem,
  ProblemId,
  ProblemSource,
} from 'schemas';

/// Problems as the code holds them: keyed by id, so a file states each id once
/// and the compiler refuses one written twice in it.
export type ProblemBank = Record<ProblemId, Omit<Problem, 'id'>>;

/// Competitions as the code holds them, keyed by id like `ProblemBank`.
export type CompetitionBank = Record<CompetitionId, Omit<CompetitionConfig, 'id'>>;

/// The entries of several banks by id, with their ids put back. An id in two
/// banks is an error, where spreading them into one object would keep the last
/// silently.
export function fromBanks<T>(banks: readonly Record<string, T>[]): Map<string, T & { id: string }> {
  const all = new Map<string, T & { id: string }>();
  for (const bank of banks) {
    for (const [id, entry] of Object.entries(bank)) {
      if (all.has(id)) throw new Error(`Two banks hold the id ${id}`);
      all.set(id, { id, ...entry });
    }
  }
  return all;
}

/// A `ProblemSource` over problems held in code.
export function inCodeProblemSource(problems: ReadonlyMap<ProblemId, Problem>): ProblemSource {
  return {
    getProblems(ids: readonly ProblemId[]) {
      const found = new Map<ProblemId, Problem>();
      for (const id of ids) {
        const problem = problems.get(id);
        if (problem !== undefined) found.set(id, problem);
      }
      return Promise.resolve(found);
    },
  };
}

/// A `CompetitionSource` over competitions held in code.
export function inCodeCompetitionSource(competitions: ReadonlyMap<CompetitionId, CompetitionConfig>): CompetitionSource {
  return {
    getCompetition(id: CompetitionId) {
      return Promise.resolve(competitions.get(id));
    },
    listCompetitions() {
      return Promise.resolve([...competitions.values()]);
    },
  };
}

/// The entries of `held` whose id is in `ids`.
export function only<T>(held: ReadonlyMap<string, T>, ids: ReadonlySet<string>): Map<string, T> {
  return new Map([...held].filter(([id]) => ids.has(id)));
}

/// One `ProblemSource` serving the problems of all of `sources`, the first
/// of them holding an id serving it: the server puts the database's ahead of
/// the code's, so a stored copy of a problem in code overrides it (#861). A
/// later source is asked only for what the earlier ones lack.
export function combinedProblemSource(sources: readonly ProblemSource[]): ProblemSource {
  return {
    async getProblems(ids) {
      const found = new Map<ProblemId, Problem>();
      for (const source of sources) {
        const missing = ids.filter(id => !found.has(id));
        if (missing.length === 0) break;
        for (const [id, problem] of await source.getProblems(missing)) found.set(id, problem);
      }
      return found;
    },
  };
}

/// One `CompetitionSource` serving the competitions of all of `sources`, the
/// first of them holding an id serving it, as in `combinedProblemSource`. The
/// list holds each id once, in the order the sources list them.
export function combinedCompetitionSource(sources: readonly CompetitionSource[]): CompetitionSource {
  return {
    async getCompetition(id) {
      for (const source of sources) {
        const competition = await source.getCompetition(id);
        if (competition !== undefined) return competition;
      }
      return undefined;
    },
    async listCompetitions() {
      const all = (await Promise.all(sources.map(source => source.listCompetitions()))).flat();
      const seen = new Set<CompetitionId>();
      return all.filter(({ id }) => !seen.has(id) && seen.add(id));
    },
  };
}
