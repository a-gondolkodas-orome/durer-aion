import { readFileSync } from 'fs';
import { unlink } from 'node:fs/promises';
import type { Server } from 'boardgame.io';
import type { Context } from 'koa';
import type { ApiErrorCode } from 'schemas';
import { refuse } from './api_error';
import { randomInt, randomUUID } from 'crypto';
import { ValidationError, ValidationErrorItem } from 'sequelize';
import { TeamsRepository } from './db';
import { OTHER_IMPORT_MAX_LENGTH, type TeamModel } from './model';
import { namesCompetition, validateStartWindow } from 'schemas';
import type { CompetitionConfig, CompetitionSource, StartWindow } from 'schemas';

// The importer's columns, in the order the export writes them. A file may hold
// them in any order: each is found by its header, whatever its case. Each row
// names the competition its team enters, by id or by edition, round and
// category (`20 online C`), so one file holds a whole round's teams, every
// category's competition at once.
const COLUMNS = ["Teamname", "Competition", "Email", "Other", "ID", "Login Code", "Credentials", "Opens At", "Closes At"] as const;
type Column = typeof COLUMNS[number];
const REQUIRED: readonly Column[] = ["Teamname", "Competition"];

/** The competition of `competitions` a row's `Competition` cell names, by its
 * id or by edition, round and category, or the reason it names none. */
export function competitionToImportInto(
  cell: string, competitions: readonly CompetitionConfig[],
): CompetitionConfig | { refused: string } {
  const text = cell.trim();
  const byId = competitions.find(({ id }) => id === text);
  if (byId !== undefined) return byId;
  const named = competitions.filter(({ metadata }) => namesCompetition(text, metadata));
  if (named.length === 1) return named[0];
  if (named.length > 1) {
    return { refused: `Több verseny is „${text}”: ${named.map(({ id }) => id).join(', ')}. Az azonosítóval egyértelmű.` };
  }
  return { refused: `Nincs ilyen verseny: „${text}”. Az azonosítója vagy a neve kell, például: 20 online C.` };
}

/** The team's own start window from a row's `Opens At` and `Closes At`
 * cells: none when both are blank, else the window or the reason it is not one. */
export function readStartWindow(opensAt: string, closesAt: string): StartWindow | undefined | { refused: string } {
  if (opensAt === '' && closesAt === '') return undefined;
  if (opensAt === '') {
    return { refused: 'a Closes At csak Opens At-tel együtt adható meg.' };
  }
  const window: StartWindow = { opensAt, ...(closesAt !== '' && { closesAt }) };
  if (validateStartWindow(window).length > 0) {
    return { refused: `az Opens At („${opensAt}”) és a Closes At („${closesAt}”) időpont kell legyen időzónával, `
      + 'például 2026-11-20T15:00+01:00, és a Closes At az Opens At után.' };
  }
  return window;
}

const headerKey = (cell: string) => cell.trim().toLowerCase();

/** Where each known column is in the file, or the reason the header cannot be
 * read. A column the header does not name reads as blank. */
function readHeader(header: string[]):
  { positions: Partial<Record<Column, number>>, unknown: string[] } | { refused: string } {
  const positions: Partial<Record<Column, number>> = {};
  const unknown: string[] = [];
  header.forEach((cell, index) => {
    const column = COLUMNS.find(name => headerKey(name) === headerKey(cell));
    if (column === undefined) {
      if (cell.trim() !== '') unknown.push(cell.trim());
    } else if (positions[column] !== undefined) {
      positions[column] = -1;
    } else {
      positions[column] = index;
    }
  });
  const twice = COLUMNS.filter(column => positions[column] === -1);
  if (twice.length > 0) {
    return { refused: `A fejléc többször is tartalmazza: ${twice.join(', ')}.` };
  }
  const missing = REQUIRED.filter(column => positions[column] === undefined);
  if (missing.length > 0) {
    // A first line holding a team rather than a header lands here too, which
    // is the point: read as a header, it would drop that team in silence.
    return { refused: `Az első sornak a fejlécnek kell lennie, benne legalább a ${REQUIRED.join(' és a ')} `
      + `oszloppal; ebből hiányzik: ${missing.join(', ')}.` };
  }
  return { positions, unknown };
}

// How many of the teams already there the grouped line names before it only
// counts the rest.
const NAMED_EXISTING = 10;

// The model's own messages are English (model.ts), and the admin page is
// Hungarian; each is worded here by the column it is about. One the table does
// not know is quoted as it came.
const UNIQUE_TEXT: Record<string, string> = {
  teamName: 'már van ilyen nevű csapat ebben a versenyben',
  // The other column of the same constraint, which postgres names too.
  competitionId: 'már van ilyen nevű csapat ebben a versenyben',
  teamId: 'már van ilyen ID-jú csapat',
  joinCode: 'már van ilyen belépőkódú csapat',
  credentials: 'már van ilyen Credentials-ű csapat',
};
const INVALID_TEXT: Record<string, string> = {
  teamName: 'a csapatnév túl hosszú (legfeljebb 255 karakter)',
  teamId: 'az ID nem érvényes UUIDv4',
  joinCode: 'a belépőkód nem 111-2222-333 alakú',
  credentials: 'a Credentials nem érvényes UUID',
  email: 'az Email túl hosszú (legfeljebb 255 karakter)',
};
function databaseText(item: ValidationErrorItem): string {
  const table = item.validatorKey === 'not_unique' ? UNIQUE_TEXT : INVALID_TEXT;
  return (item.path !== null ? table[item.path] : undefined) ?? item.message;
}

/** What a row sets in a team that is already there: each field the file has
 * a column for, where it differs. The file wins, so a re-import fixes a bad
 * one, and a blank cell clears; a field the file has no column for, given as
 * undefined, is left as it is. The name, the competition and the identifiers
 * name the team rather than describe it, so they are never changed, and
 * `other` is not offered: the admin routes append their audit trail to it. */
export function changesTo(
  team: Pick<TeamModel, 'email' | 'startOpensAt' | 'startClosesAt'>,
  file: { email: string | undefined, startWindow?: StartWindow | null },
): Partial<Pick<TeamModel, 'email' | 'startOpensAt' | 'startClosesAt'>> {
  const changes: Partial<Pick<TeamModel, 'email' | 'startOpensAt' | 'startClosesAt'>> = {};
  if (file.email !== undefined && file.email !== (team.email ?? '')) changes.email = file.email;
  // The two columns are one window: a file with either sets both.
  if (file.startWindow !== undefined) {
    const opensAt = file.startWindow?.opensAt ?? null;
    const closesAt = file.startWindow?.closesAt ?? null;
    if (opensAt !== team.startOpensAt || closesAt !== team.startClosesAt) {
      changes.startOpensAt = opensAt;
      changes.startClosesAt = closesAt;
    }
  }
  return changes;
}

function randomDigits(numDigits: number) {
  let result = "";
  for (let i = 0; i < numDigits; i++) { result += `${randomInt(0, 10)}`; }
  return result;
}

function generateLoginCode() {
  return `${randomDigits(3)}-${randomDigits(4)}-${randomDigits(3)}`;
}
export async function import_teams_from_tsv_locally(
  teams: TeamsRepository, filename: string, competitionSource: CompetitionSource,
) {
  const { successful, existing, updated, failed, export_table, logs } =
    await import_teams_from_tsv(teams, filename, competitionSource);
  for (let i = 0; i < logs.value.length; i++) {
    console[logs.sev[i]](logs.value[i]);
  }
  // stderr, like the row messages above: stdout is the export alone.
  console.error(`Összesen ${successful} csapat került be, ${existing} már szerepelt (${updated} frissült), ${failed} sor hibás.`);
  export_table.unshift([...COLUMNS]);
  // The export goes to stdout, and the caller's shell writes it to a file
  // (DEPLOYMENT.md § 7). So the file is the host user's own, whatever uid the
  // container runs as. Waits for the write, because the caller exits as soon as
  // this returns, and a write to a pipe is asynchronous.
  const text = `${export_table.map(row => row.join('\t')).join('\n')}\n`;
  await new Promise<void>((resolve, reject) => {
    process.stdout.write(text, error => { if (error) reject(error); else resolve(); });
  });
}

/** What an importer other than the organisers may not do. */
export interface ImportLimits {
  /** A new team's ID, Login Code and Credentials are the server's to make:
   *  a row giving one for a team not yet imported is refused, so no one picks
   *  another team's secrets or probes for one that is taken. A row naming a
   *  team already there may still repeat that team's own, as an export does. */
  generatedIdentifiers?: boolean;
  /** How many new teams the file may add; the rows past it are refused. */
  newTeams?: number;
  /** The export's Credentials column is left blank: they are the team's own
   *  browser's, which gets them at login. A blank cell still re-imports as the
   *  same team. */
  withheldCredentials?: boolean;
}

export async function import_teams_from_tsv(
  teams: TeamsRepository, filename: string, competitionSource: CompetitionSource,
  { generatedIdentifiers = false, newTeams = Infinity, withheldCredentials = false }: ImportLimits = {},
) {
  // Read once, so every row of a file is checked against the same competitions.
  const competitions = await competitionSource.listCompetitions();
  const logs: {
    sev: ('warn' | 'error')[];
    value: string[];
  } = {
    sev: [],
    value: [],
  };

  function onwarn(msg: string) { logs.value.push(msg); logs.sev.push('warn') }
  function onerror(msg: string) { logs.value.push(msg); logs.sev.push('error') }


  const untrimmed_rows = readFileSync(filename, 'utf-8').split('\n');
  const rows = untrimmed_rows;
  if (rows[rows.length - 1].trim() === "") {
    rows.pop();
  }
  const table = rows.map(row => row.split('\t'));
  const header = table.shift() ?? [];
  const export_table: string[][] = [];
  const read = readHeader(header);
  // A header with no tab is one cell, so every column reads as missing even
  // when the words are all there: that is the one thing to say about it.
  if (header.length === 1 && header[0].trim() !== '') {
    onerror('Egy csapat sem került be. A fejlécben nincs tabulátor: az oszlopokat tabulátorral kell elválasztani, '
      + 'nem szóközzel.');
    onerror(`A fájl első sora: „${header[0].trim()}”`);
    return { successful: 0, existing: 0, updated: 0, failed: 0, export_table, logs };
  }
  if ('refused' in read) {
    onerror(`Egy csapat sem került be. ${read.refused}`);
    onerror(`A fájl első sora: ${header.map(cell => cell.trim()).join(', ')}`);
    onerror('Oszlopok, tetszőleges sorrendben: Teamname és Competition (kötelező, a Competition a verseny '
      + 'neve, például 20 online C, vagy az azonosítója); Email, Other, ID, Login Code, Credentials, Opens At és Closes At (elhagyható; '
      + 'az ID-t, a Login Code-ot és a Credentials-t ilyenkor a szerver generálja, az Opens At és a Closes At a csapat '
      + 'saját indítási ablaka a versenyé helyett).');
    return { successful: 0, existing: 0, updated: 0, failed: 0, export_table, logs };
  }
  if (read.unknown.length > 0) {
    onwarn(`Ezeket az oszlopokat nem ismerjük, kimaradnak: ${read.unknown.join(', ')}`);
  }
  const { positions } = read;

  let successful = 0;
  let failed = 0; // not counting blank lines
  await teams.connect();
  // Re-running a grown registration list is how late teams are added, and
  // re-running a corrected one how a bad import is fixed, so a row naming a
  // team that is already in its competition is that team, not a clash — as
  // long as the identifiers it supplies are that team's own. What the row
  // changes in it is `changesTo`'s to say.
  const liveKey = (competitionId: string, teamName: string) => JSON.stringify([competitionId, teamName]);
  const live = new Map((await teams.listTeams() ?? [])
    .map(team => [liveKey(team.competitionId, team.teamName), team]));
  const unchanged: string[] = [];
  const updated: string[] = [];
  for (const [index, row] of table.entries()) {
    // The file's own line number, header included, as an editor shows it.
    const line = index + 2;
    // A blank line is what an editor leaves between blocks or at the end.
    if (row.every(column => column.trim() === '')) {
      continue;
    }
    // A line with text and no tab is not a row with blank columns: it is a
    // file separated by spaces, which cannot be split safely — a team name
    // holds spaces of its own.
    if (row.length === 1) {
      onerror(`${line}. sor: nincs benne tabulátor („${row[0].trim()}”), az oszlopokat tabulátorral kell `
        + 'elválasztani, nem szóközzel.');
      failed++;
      continue;
    }
    // Trim: Remove possible '\r' characters in windows CRLF. A column the
    // header leaves out, or a row ending before it, reads as blank, so a team
    // with no Email or Other is stored with empty strings.
    const cell = (column: Column) => {
      const position = positions[column];
      return position === undefined ? '' : (row[position] ?? '').trim();
    };
    const teamname = cell("Teamname");
    const competitionId = cell("Competition");
    const email = cell("Email");
    const other = cell("Other");
    const readWindow = readStartWindow(cell("Opens At"), cell("Closes At"));
    const startWindow = readWindow !== undefined && 'refused' in readWindow ? undefined : readWindow;
    // Every problem names the line and the team, so each stands on its own.
    const where = teamname === '' ? `${line}. sor` : `${line}. sor (${teamname})`;
    let ok = true;
    let teamId = cell("ID");
    let login_code = cell("Login Code");
    let credentials = cell("Credentials");
    if (teamname === "") {
      onerror(`${where}: hiányzik a csapatnév.`);
      ok = false;
    }

    let into: ReturnType<typeof competitionToImportInto> | null = null;
    if (competitionId === "") {
      onerror(`${where}: hiányzik a verseny (Competition): az azonosítója vagy a neve, például 20 online C.`);
      ok = false;
    } else {
      into = competitionToImportInto(competitionId, competitions);
      if ('refused' in into) {
        onerror(`${where}: ${into.refused}`);
        ok = false;
      }
    }

    if (readWindow !== undefined && 'refused' in readWindow) {
      onerror(`${where}: ${readWindow.refused}`);
      ok = false;
    }

    // Stricter than the column, on purpose: the admin routes append an audit
    // trail to this field, and `model.ts` says what the gap is for.
    if (other.length > OTHER_IMPORT_MAX_LENGTH) {
      onerror(`${where}: az Other túl hosszú (${other.length} karakter, legfeljebb ${OTHER_IMPORT_MAX_LENGTH}).`);
      ok = false;
    }

    // By the competition's id, which a row naming it by edition, round and
    // category does not hold.
    const there = into !== null && !('refused' in into)
      ? live.get(liveKey(into.id, teamname)) : undefined;
    if (ok && there !== undefined) {
      const differs = [
        teamId !== '' && teamId !== there.teamId ? 'ID' : null,
        login_code !== '' && login_code !== there.joinCode ? 'belépőkód' : null,
        credentials !== '' && credentials !== there.credentials ? 'Credentials' : null,
      ].filter(name => name !== null);
      if (differs.length > 0) {
        onerror(`${where}: már van ilyen nevű csapat, de más ${differs.join(', ')} értékkel.`);
        failed++;
        continue;
      }
      const windowInFile = positions["Opens At"] !== undefined || positions["Closes At"] !== undefined;
      const changes = changesTo(there, {
        email: positions.Email === undefined ? undefined : email,
        startWindow: windowInFile ? startWindow ?? null : undefined,
      });
      if (Object.keys(changes).length === 0) {
        unchanged.push(teamname);
        continue;
      }
      try {
        await teams.updateTeam(there, changes);
        updated.push(teamname);
      } catch (err) {
        if (!(err instanceof ValidationError)) throw err;
        const reasons = err.errors.length > 0 ? [...new Set(err.errors.map(databaseText))].join('; ') : err.message;
        onerror(`${where}: ${reasons}.`);
        failed++;
      }
      continue;
    }

    if (ok && generatedIdentifiers && (teamId !== '' || login_code !== '' || credentials !== '')) {
      onerror(`${where}: új csapatnak az ID-t, a Login Code-ot és a Credentials-t a szerver adja, ezeket hagyd üresen.`);
      ok = false;
    }
    if (ok && successful >= newTeams) {
      onerror(`${where}: legfeljebb ${newTeams} új csapat kerülhet be, ez már nem fér el.`);
      ok = false;
    }

    if (teamId === "") {
      teamId = randomUUID();
    }

    if (login_code === "") {
      login_code = generateLoginCode();
    }

    if (credentials === "") {
      credentials = randomUUID();
    }

    if (ok && into !== null && !('refused' in into)) {
      try {
        await teams.insertTeam({
          teamname, competitionId: into.id, email, other,
          startWindow, teamId,
          joinCode: login_code, credentials,
        });
      } catch (err) {
        if (err instanceof ValidationError) {
          // A constraint the database refuses can come with no items at all.
          // A constraint over two columns names both, with one reason.
          const reasons = err.errors.length > 0 ? [...new Set(err.errors.map(databaseText))].join('; ') : err.message;
          onerror(`${where}: ${reasons}.`);
          ok = false;
        } else {
          console.error('We experienced an unexpected error during import. This type of error is not handled in the import script, please file a bug report in the GitHub repository!')
          throw err;
        }
      }
    }

    if (ok) {
      // The id, however the row named the competition: it stays the same when
      // a competition with the same name is registered later.
      const row_to_export = [teamname, into !== null && !('refused' in into) ? into.id : competitionId, email, other,
        teamId, login_code, withheldCredentials ? '' : credentials, startWindow?.opensAt ?? '', startWindow?.closesAt ?? ''];
      export_table.push(row_to_export);
      successful++;
    } else {
      failed++;
    }
  }

  const names = (teams: string[]) => teams.slice(0, NAMED_EXISTING).join(', ')
    + (teams.length > NAMED_EXISTING ? ` és még ${teams.length - NAMED_EXISTING}` : '');
  // First, so the rows that did go wrong are not read as part of them.
  if (unchanged.length > 0) {
    logs.value.unshift(`${unchanged.length} csapat már szerepelt, változatlanul: ${names(unchanged)}.`);
    logs.sev.unshift('warn');
  }
  if (updated.length > 0) {
    logs.value.unshift(`${updated.length} csapat már szerepelt, a fájl szerint frissült: ${names(updated)}.`);
    logs.sev.unshift('warn');
  }

  return { successful, existing: unchanged.length + updated.length, updated: updated.length, failed, export_table, logs };
}

interface UploadedFile { filepath: string; originalFilename?: string | null }

/** Runs `importFile` on the TSV a multipart request uploaded as `file`,
 *  refusing anything else, and deletes every upload after. formidable stores
 *  the upload under a random name, so the extension is checked on the name the
 *  client sent. */
export async function withUploadedTsv<T>(ctx: Server.AppCtx, importFile: (filepath: string) => Promise<T>): Promise<T> {
  // boardgame.io's context leaves the request untyped; this is what koa-body
  // puts there: one file per field, or a list when a field is sent twice.
  const files = ctx.request.files as Record<string, UploadedFile | UploadedFile[] | undefined> | undefined;
  try {
    const file = files?.file ?? refuse(ctx, 400, "IMPORT_NO_FILE", 'No files uploaded!');
    if (Array.isArray(file)) {
      refuse(ctx, 400, "IMPORT_MULTIPLE_FILES", 'Multiple files are not supported.');
    }
    if (!file.originalFilename?.endsWith('.tsv')) {
      refuse(ctx, 400, "IMPORT_NOT_TSV", 'Invalid file format. Only TSV files are allowed.');
    }
    return await importFile(file.filepath);
  } finally {
    // Every field, not only `file`: formidable writes whatever is uploaded.
    const uploaded = Object.values(files ?? {}).flat().filter(f => f !== undefined);
    await Promise.all(uploaded.map(f => unlink(f.filepath).catch(() => undefined)));
  }
}

/** formidable's error codes the import answers with a code of its own. */
// The size of the fields, the number of fields, all files, the number of files, one file.
const UPLOAD_TOO_LARGE = new Set([1006, 1007, 1009, 1015, 1016]);
const UPLOAD_EMPTY_FILE = 1010;

/** koa-body's `onError` for a TSV upload. formidable gives its status in
 *  `httpCode`, which Koa does not read, so rethrown as it is a client's
 *  mistake — an empty file, too many fields — answers 500. Throws the answer
 *  `refuse` gives, which cannot take koa-body's context type. */
export function refuseUpload(error: Error, ctx: Context): never {
  const { code, httpCode } = error as Error & { code?: unknown; httpCode?: unknown };
  if (typeof code === 'number' && UPLOAD_TOO_LARGE.has(code)) {
    ctx.throw(413, error.message, { code: "IMPORT_TOO_LARGE" satisfies ApiErrorCode });
  }
  if (code === UPLOAD_EMPTY_FILE) {
    ctx.throw(400, 'The uploaded file is empty.', { code: "IMPORT_EMPTY_FILE" satisfies ApiErrorCode });
  }
  if (typeof httpCode === 'number' && httpCode >= 400 && httpCode < 500) {
    ctx.throw(httpCode, error.message);
  }
  throw error;
}
