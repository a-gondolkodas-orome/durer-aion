import type { CompetitionConfig, Language, Problem, StartWindow } from 'schemas';
import { LANGUAGES } from 'schemas';

// What the competition import's review (CompetitionImport.tsx) works out from
// a bundle and the server's dry run of it.

/// A bundle as far as the review reads it: one the server's dry run has read,
/// so its maps hold competitions and problems by id, without the id.
export interface ReviewedBundle {
  competitions: Record<string, Omit<CompetitionConfig, 'id'>>;
  problems: Record<string, Omit<Problem, 'id'>>;
  [field: string]: unknown;
}

/// A start window's two fields as typed, empty for none.
export interface WindowFields {
  opensAt: string;
  closesAt: string;
}

export function windowFields(window: StartWindow | undefined): WindowFields {
  return { opensAt: window?.opensAt ?? '', closesAt: window?.closesAt ?? '' };
}

/// `bundle` with each competition's start window as typed in `windows`, the
/// rest as the file has it. A window is given as typed, trimmed: the server's
/// dry run says what is wrong with one.
export function withWindows(bundle: ReviewedBundle, windows: Record<string, WindowFields>): ReviewedBundle {
  return {
    ...bundle,
    competitions: Object.fromEntries(Object.entries(bundle.competitions).map(([id, competition]) => {
      const fields = windows[id];
      if (fields === undefined) return [id, competition];
      const rest = { ...competition };
      delete rest.startWindow;
      const opensAt = fields.opensAt.trim();
      const closesAt = fields.closesAt.trim();
      return [id, opensAt === '' && closesAt === '' ? rest
        : { ...rest, startWindow: { opensAt, ...(closesAt !== '' && { closesAt }) } }];
    })),
  };
}

/// One way a problem differs from its stored copy, as the review lists it.
export type ProblemChange =
  | { field: 'answer', before: number, after: number }
  | { field: 'text' | 'image', language: Language, before: string | undefined, after: string | undefined };

/// How `after` differs from `before`: its answer, then each language's text
/// and image, in the order `LANGUAGES` gives.
export function problemChanges(before: Omit<Problem, 'id'>, after: Omit<Problem, 'id'>): ProblemChange[] {
  const changes: ProblemChange[] = [];
  if (before.answer !== after.answer) changes.push({ field: 'answer', before: before.answer, after: after.answer });
  for (const language of LANGUAGES) {
    const [was, is] = [before.content[language], after.content[language]];
    if (was?.problemText !== is?.problemText) {
      changes.push({ field: 'text', language, before: was?.problemText, after: is?.problemText });
    }
    if (was?.imageUrl !== is?.imageUrl) {
      changes.push({ field: 'image', language, before: was?.imageUrl, after: is?.imageUrl });
    }
  }
  return changes;
}
