import type { Language, Problem, ProblemContent } from 'schemas';
import { LANGUAGES, RELAY_ANSWER_MAX, RELAY_ANSWER_MIN } from 'schemas';

// The problem editor's form, as typed. The server validates; the form only
// refuses an answer a team could not type into the relay's answer form. The hints are not edited, as nothing
// shows them to a team: stored ones are kept.

const FIELDS = ['problemText', 'imageUrl'] as const satisfies readonly (keyof ProblemContent)[];

export type ContentForm = Record<typeof FIELDS[number], string>;

export interface ProblemForm {
  answer: string;
  content: Record<Language, ContentForm>;
}

export function problemForm(problem: Problem): ProblemForm {
  return {
    answer: String(problem.answer),
    content: Object.fromEntries(LANGUAGES.map(language => [language,
      Object.fromEntries(FIELDS.map(field => [field, problem.content[language]?.[field] ?? '']))])) as
      Record<Language, ContentForm>,
  };
}

/// Whether the language has content: one without is left out of the problem.
export function hasContent(form: ContentForm): boolean {
  return FIELDS.some(field => form[field].trim() !== '');
}

export const ANSWER_RANGE = `${RELAY_ANSWER_MIN} és ${RELAY_ANSWER_MAX} közötti egész számot írj ide.`;
/// The answer field's hint while it holds no error.
export const ANSWER_HINT = `Egész szám ${RELAY_ANSWER_MIN} és ${RELAY_ANSWER_MAX} között.`;

/// `original` changed by the form. The text is kept as typed, since LaTeX can
/// be whitespace-sensitive. A language left out takes its hints with it.
export function problemFromForm(form: ProblemForm, original: Problem): { problem: Problem } | { answerError: string } {
  const answer = form.answer.trim();
  if (!/^-?\d+$/.test(answer)) return { answerError: 'Egész számot írj ide.' };
  // As the server checks it (`answerRangeErrors`), but said beside the field.
  if (Number(answer) < RELAY_ANSWER_MIN || Number(answer) > RELAY_ANSWER_MAX) return { answerError: ANSWER_RANGE };
  const content = Object.fromEntries(LANGUAGES.filter(language => hasContent(form.content[language])).map((language) => {
    const { problemText, imageUrl } = form.content[language];
    const { help1, help2 } = original.content[language] ?? {};
    return [language, {
      problemText,
      ...(imageUrl.trim() !== '' && { imageUrl: imageUrl.trim() }),
      ...(help1 !== undefined && { help1 }),
      ...(help2 !== undefined && { help2 }),
    }];
  }));
  return { problem: { id: original.id, answer: Number(answer), content } };
}

export interface ProblemChange {
  name: string;
  before: string;
  after: string;
  /// Prose, which the review shows as a word diff: the text and the hints.
  text: boolean;
}

/// What the save changes, field by field, hints included; '' for none. A
/// teacher's problems are Hungarian alone, so for one Hungarian goes unnamed.
export function problemChanges(before: Problem, after: Problem, teacher = false): ProblemChange[] {
  const changes: ProblemChange[] = [];
  if (before.answer !== after.answer) changes.push({ name: 'Válasz', before: String(before.answer), after: String(after.answer), text: false });
  for (const language of LANGUAGES) {
    const inLanguage = teacher && language === 'hu' ? '' : ` (${LANGUAGE_NAMES[language]})`;
    for (const field of Object.keys(FIELD_NAMES) as (keyof ProblemContent)[]) {
      const was = before.content[language]?.[field] ?? '';
      const is = after.content[language]?.[field] ?? '';
      if (was !== is) changes.push({ name: `${teacher && field === 'imageUrl' ? 'Kép' : FIELD_NAMES[field]}${inLanguage}`, before: was, after: is, text: field !== 'imageUrl' });
    }
  }
  return changes;
}

export const LANGUAGE_NAMES: Record<Language, string> = { hu: 'magyar', en: 'angol' };

export const FIELD_NAMES: Record<keyof ProblemContent, string> = {
  problemText: 'Szöveg (LaTeX)',
  imageUrl: 'Kép címe',
  help1: 'Első segítség',
  help2: 'Második segítség',
};

/// The problems before and after `problemId` in a relay, in play order, and
/// where it stands: what the editor steps through. A relay holds a problem
/// at most once (`validateCompetition`).
export function relayNeighbours(problemIds: readonly string[], problemId: string):
  { previous?: string, next?: string, position: number, count: number } | undefined {
  const index = problemIds.indexOf(problemId);
  if (index === -1) return undefined;
  return {
    ...(index > 0 && { previous: problemIds[index - 1] }),
    ...(index + 1 < problemIds.length && { next: problemIds[index + 1] }),
    position: index + 1,
    count: problemIds.length,
  };
}

// A draft is kept in the tab's sessionStorage only when the editor steps to
// another problem, and taken back, once, when that problem's editor next opens.
// It is kept with the form it was typed over, and dropped if the stored
// problem has changed since, so that it never silently undoes someone's save.

const draftKey = (problemId: string) => `problem-draft:${problemId}`;

interface StoredDraft { base: ProblemForm, form: ProblemForm }

/// Whether the draft was kept: with storage blocked or full it was not, and
/// leaving the page should warn as any other way out does.
export function keepDraft(problemId: string, base: ProblemForm, form: ProblemForm): boolean {
  try {
    sessionStorage.setItem(draftKey(problemId), JSON.stringify({ base, form } satisfies StoredDraft));
    return true;
  } catch {
    return false;
  }
}

/// The draft kept for the problem whose form is now `base`, if any. Reading
/// leaves it in place, so that a render may call it twice; `dropDraft` removes it.
export function readDraft(problemId: string, base: ProblemForm): ProblemForm | undefined {
  try {
    const stored = sessionStorage.getItem(draftKey(problemId));
    if (stored === null) return undefined;
    const draft = JSON.parse(stored) as StoredDraft;
    return JSON.stringify(draft.base) === JSON.stringify(base) ? draft.form : undefined;
  } catch {
    return undefined;
  }
}

export function dropDraft(problemId: string): void {
  try {
    sessionStorage.removeItem(draftKey(problemId));
  } catch {
    // Nothing was kept, then.
  }
}
