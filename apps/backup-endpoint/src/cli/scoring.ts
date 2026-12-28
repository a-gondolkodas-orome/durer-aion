// cspell:ignore relaystart relayend strategystart strategyend stratstep
import type { State } from 'boardgame.io';
import { LATE_MOVE_GRACE_MS, strategyPoints, type MyGameState } from 'game';
import { relayStrategy, type Problem } from 'game/relay-judge';
import { isOpen, type LoginWindow } from '../teams_file.ts';

// A team's scores from the files the backup page uploaded (sendData.ts names
// them). The files come from the team's browser: what can be judged again is,
// and what cannot be right is a warning for an organiser, never a changed score.

/** One uploaded file, off its key `<receivedAt>_<page load>_<kind>_<sent at>`. */
export interface Upload {
  receivedAt: number;
  /** By the team's own clock. */
  sentAt: number;
  kind: string;
  content: unknown;
}

const KEY = /^(\d{4}-\d\d-\d\d)T(\d\d)(\d\d)(\d\d\.\d{3}Z)_\d{6}_(.+)_(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)(\d{3})$/;

/** The upload of a file name, or null for one the page does not write. */
export function readUpload(name: string, text: string): Upload | null {
  const match = KEY.exec(name);
  if (match === null) return null;
  const [, date, hour, minute, second, kind, y, mo, d, h, mi, s, ms] = match;
  let content: unknown = null;
  try {
    content = JSON.parse(text);
  } catch {
    // A start or a login says all it has to in its name.
  }
  return {
    receivedAt: Date.parse(`${date}T${hour}:${minute}:${second}`),
    sentAt: Date.parse(`${y}-${mo}-${d}T${h}:${mi}:${s}.${ms}Z`),
    kind: kind.replace(/^(relay|relayend|strategyend)_.*$/, '$1'),
    content,
  };
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const stateOf = ({ content }: Upload) => isRecord(content) && isRecord(content.G) ? content.G : {};

/** What a browser may be behind by before an answer counts as late here: the
 * game's own allowance, and a minute for the network. */
const LATE_MS = LATE_MOVE_GRACE_MS + 60_000;

export interface MatchScore {
  points: number;
  warnings: string[];
  /** Why an organiser has to decide this score: the team played more than one match. */
  evaluate?: string;
}
export interface RelayScore extends MatchScore {
  /** Of each problem done with, as the live state's `previousPoints`. */
  problemPoints: number[];
}

/** The relay's points for a team's answers in order, judged by the live round's own judge. */
export function judgeAnswers(problems: Problem[], answers: readonly number[]): number[] {
  const judge = relayStrategy(problems);
  const points: number[] = [];
  let tries = 1;
  let available = problems[0]?.points ?? 0;
  for (const answer of answers) {
    // Past the last problem the match is over.
    if (points.length === problems.length) break;
    const G = { currentProblem: points.length, numberOfTry: tries, currentProblemAvailablePoints: available, answer };
    const [args, move] = judge({ G } as State<MyGameState>, '1');
    if (move === 'nextTry') {
      tries += 1;
      available = args[0] as number;
      continue;
    }
    const correct = move === 'newProblem' ? args[1] : args[0];
    points.push(correct === true ? available : 0);
    tries = 1;
    available = problems[points.length]?.points ?? 0;
  }
  return points;
}

/** The files of each match, which its start time tells apart, first match first. */
function matchesOf(uploads: readonly Upload[]): Upload[][] {
  const matches = Map.groupBy(uploads.filter(upload => typeof stateOf(upload).start === 'string'), upload => stateOf(upload).start);
  return [...matches.values()];
}

const pageStart = ([first]: Upload[]) => Date.parse(String(stateOf(first).start));

/** When the function took the start of `match`, by the server's clock. */
function startedAt(starts: readonly Upload[], match: Upload[]): number {
  const [first] = match;
  // The match starts on the page just after the file does; a team that started
  // more than once has a file for each.
  const own = starts.filter(({ sentAt }) => sentAt <= pageStart(match) + 5_000).at(-1);
  return Math.min(own?.receivedAt ?? first.receivedAt, first.receivedAt);
}

function lateness(startAt: number, receivedAt: number, durationMinutes: number): string[] {
  const late = receivedAt - startAt - durationMinutes * 60_000;
  return late <= LATE_MS ? [] : [`az utolsó számító lépés ${Math.ceil(late / 60_000)} perccel az idő letelte után érkezett meg `
    + '(hálózati hiba, vagy átállított óra)'];
}

const clock = new Intl.DateTimeFormat('hu', { timeZone: 'Europe/Budapest', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });

interface PlayedMatch<T> {
  files: Upload[];
  startAt: number;
  /** By the team's own clock. */
  pageStartAt: number;
  score: T;
}

/** Why the start of a match is for an organiser to look at though it counts:
 * empty for one in the team's own window by the server's clock, undefined for
 * one that does not count. The files of a match wait in the browser while the
 * network is down, so a start may arrive after the window it was made in. */
function startWarnings({ startAt, pageStartAt }: PlayedMatch<unknown>, windows: readonly LoginWindow[] | undefined): string[] | undefined {
  if (windows === undefined || isOpen(windows[0], startAt)) return [];
  if (windows.some(window => isOpen(window, startAt))) return ['a saját belépési idején kívül kezdte, de a forduló idejében, így számít'];
  if (!windows.some(window => isOpen(window, pageStartAt))) return undefined;
  return [`a mérkőzése ${clock.format(startAt)}-kor érkezett meg, a belépési időn kívül, de a csapat órája szerint `
    + `${clock.format(pageStartAt)}-kor kezdte, így számít (hálózati hiba, vagy átállított óra)`];
}

/** The first of a team's matches started while it could log in, as the live
 * round has one of each. A team that played more is for the organisers to
 * evaluate: its computer may have died, or it may have started again knowing
 * the problems. */
function pickFirst<T extends MatchScore & Partial<RelayScore>>(matches: readonly PlayedMatch<T>[], starts: number, windows: readonly LoginWindow[] | undefined, none: T): T {
  const inWindow = (match: PlayedMatch<T>) => startWarnings(match, windows) !== undefined;
  const first = matches.find(inWindow);
  const score = first ? { ...first.score, warnings: [...startWarnings(first, windows) ?? [], ...first.score.warnings] } : none;
  const listed = matches.map(match => `${clock.format(match.startAt)} – ${clock.format(match.files[match.files.length - 1].receivedAt)}: `
    + `${match.score.points} pont${match.score.problemPoints ? ` [${match.score.problemPoints.join(', ')}]` : ''}${inWindow(match) ? '' : ' (a belépési időn kívül kezdte, nem számít)'}`).join('; ');
  if (matches.length > 1) return { ...score, evaluate: `${matches.length} mérkőzést játszott, most az első számít. Kezdés – utolsó lépés: ${listed}` };
  if (!matches.some(inWindow)) return { ...score, warnings: [`a mérkőzése nem számít: ${listed}`] };
  return starts > 1 ? { ...score, warnings: [...score.warnings, `${starts}-szer kezdte el, de csak egyszer játszott`] } : score;
}

function relayMatch(match: Upload[], end: Upload | undefined, startAt: number, problems: Problem[], durationMinutes: number): RelayScore {
  const answersIn = (upload: Upload) => {
    const { previousAnswers, answer, end } = stateOf(upload);
    const judged = Array.isArray(previousAnswers)
      ? previousAnswers.flat().map(it => isRecord(it) ? it.answer : undefined).filter(it => typeof it === 'number') : [];
    // The answer just given, which the game does not judge past its allowance.
    const inTime = !(upload.sentAt > Date.parse(String(end)) + LATE_MOVE_GRACE_MS);
    return typeof answer === 'number' && inTime ? [...judged, answer] : judged;
  };
  // Every step repeats the answers before it, so the fullest has them all.
  const fullest = match.reduce((best, upload) => answersIn(upload).length > answersIn(best).length ? upload : best);
  const problemPoints = judgeAnswers(problems, answersIn(fullest));
  const points = problemPoints.reduce((sum, it) => sum + it, 0);
  const warnings = lateness(startAt, fullest.receivedAt, durationMinutes);
  const shown = end && stateOf(end).points;
  if (typeof shown === 'number' && shown !== points) {
    warnings.push(`a csapat oldala ${shown} pontot mutatott, a válaszai ${points} pontot érnek`);
  }
  return { points, problemPoints, warnings };
}

/** `windows` are when the team could log in, its own first; without them every match counts. */
export function scoreRelay(uploads: readonly Upload[], problems: Problem[], durationMinutes: number, windows?: readonly LoginWindow[]): RelayScore | undefined {
  const starts = uploads.filter(({ kind }) => kind === 'relaystart');
  const matches = matchesOf(uploads.filter(({ kind }) => kind === 'relay'));
  // Started and never answered: 0, as in the live round.
  const none = { points: 0, problemPoints: [], warnings: [] };
  if (matches.length === 0) return starts.length === 0 ? undefined : none;
  const scores = matches.map((match, i) => {
    const next = matches.at(i + 1)?.[0].sentAt ?? Infinity;
    const end = uploads.find(({ kind, sentAt }) => kind === 'relayend' && sentAt >= match[match.length - 1].sentAt && sentAt < next);
    const startAt = startedAt(starts, match);
    return { files: match, startAt, pageStartAt: pageStart(match), score: relayMatch(match, end, startAt, problems, durationMinutes) };
  });
  return pickFirst(scores, starts.length, windows, none);
}

/** The points for a match's live games in order, as `recordWinner` counts them. */
export function pointsOfResults(results: readonly unknown[]): number {
  const secondWin = results.findIndex((result, i) => result === 'won' && results[i - 1] === 'won');
  return secondWin === -1 ? 0 : strategyPoints(results.slice(0, secondWin).filter(result => result === 'lost').length);
}

/** `windows` as in `scoreRelay`. */
export function scoreStrategy(uploads: readonly Upload[], durationMinutes: number, windows?: readonly LoginWindow[]): MatchScore | undefined {
  const starts = uploads.filter(({ kind }) => kind === 'strategystart');
  const matches = matchesOf(uploads.filter(({ kind }) => kind === 'stratstep' || kind === 'strategyend'));
  const none = { points: 0, warnings: [] };
  if (matches.length === 0) return starts.length === 0 ? undefined : none;
  const resultsIn = (upload: Upload) => {
    const { liveResults } = stateOf(upload);
    return Array.isArray(liveResults) ? liveResults as unknown[] : [];
  };
  const scores = matches.map(match => {
    // The first file to hold every result, so that one sent on leaving a
    // finished match does not read as late.
    const fullest = match.reduce((best, upload) => resultsIn(upload).length > resultsIn(best).length ? upload : best);
    const points = pointsOfResults(resultsIn(fullest));
    const startAt = startedAt(starts, match);
    const warnings = points === 0 ? [] : lateness(startAt, fullest.receivedAt, durationMinutes);
    const shown = Math.max(...match.map(upload => Number(stateOf(upload).points) || 0));
    if (shown !== points) warnings.push(`a csapat oldala ${shown} pontot mutatott, a játszmái ${points} pontot érnek`);
    return { files: match, startAt, pageStartAt: pageStart(match), score: { points, warnings } };
  });
  return pickFirst(scores, starts.length, windows, none);
}
