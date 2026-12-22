import { readFileSync } from 'fs';
import { unlink } from 'node:fs/promises';
import type { Server } from 'boardgame.io';
// Both from the one entry: the CommonJS build gives each entry a CsvError
// class of its own, so one taken from `csv-parse` is not what `csv-parse/sync`
// throws, and the bundled server is CommonJS.
import { CsvError, parse } from 'csv-parse/sync';
import { refuse, refuseUpload } from './api_error';
import { randomInt, randomUUID } from 'crypto';
import { ValidationError, ValidationErrorItem } from 'sequelize';
import { TeamsRepository } from './db';
import { OTHER_IMPORT_MAX_LENGTH, type TeamModel } from './model';
import { namesCompetition, teamTableCell, validateStartWindow } from 'schemas';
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

// What separates the columns, which the header says: a tab, as the export and
// a spreadsheet's tab-delimited text have it; a semicolon, as Excel's CSV has
// it where the decimal mark is a comma, so in Hungarian; or a comma, as an
// English CSV has it. Tried in this order when a header reads the same either way.
const SEPARATORS = [
  { separator: '\t', name: 'tabulátor', by: 'tabulátorral' },
  { separator: ';', name: 'pontosvessző', by: 'pontosvesszővel' },
  { separator: ',', name: 'vessző', by: 'vesszővel' },
] as const;
type Separator = typeof SEPARATORS[number];

/** Where `bytes` first stops being UTF-8, and whether it holds a UTF-8
 *  character beyond ASCII anywhere; undefined when it is UTF-8 throughout.
 *  Overlong forms and surrogates pass: `TextDecoder` has already said the
 *  file is not UTF-8, and this only says how. */
function utf8Break(bytes: Uint8Array): { offset: number, multibyte: boolean } | undefined {
  let offset: number | undefined;
  let multibyte = false;
  for (let i = 0; i < bytes.length;) {
    const lead = bytes[i];
    const length = lead < 0x80 ? 1 : lead >= 0xc2 && lead <= 0xdf ? 2 : lead >= 0xe0 && lead <= 0xef ? 3
      : lead >= 0xf0 && lead <= 0xf4 ? 4 : 0;
    if (length === 0 || i + length > bytes.length
      || !bytes.subarray(i + 1, i + length).every(byte => (byte & 0xc0) === 0x80)) {
      offset ??= i;
      i++;
      continue;
    }
    if (length > 1) multibyte = true;
    i += length;
  }
  return offset === undefined ? undefined : { offset, multibyte };
}

/** The line, counted from 1 as an editor counts it, that byte `offset` is on. */
function lineAt(bytes: Uint8Array, offset: number): number {
  let line = 1;
  for (let i = 0; i < offset; i++) {
    // `\r\n` is one ending, counted at its `\n`; a bare `\r` is one too.
    if (bytes[i] === 0x0a || (bytes[i] === 0x0d && bytes[i + 1] !== 0x0a)) line++;
  }
  return line;
}

/** The text of an uploaded file, whatever it was saved as, with a word on how
 *  it may have been misread, or why it holds no table. Its name is not asked:
 *  the content says what it is. */
export function decodeTeamsFile(bytes: Uint8Array): { text: string, warning?: string } | { refused: string } {
  const startsWith = (...signature: number[]) => signature.every((byte, index) => bytes[index] === byte);
  // A zip is an .xlsx or an .ods, and this signature an .xls: a workbook,
  // which a spreadsheet saves as text on request.
  if (startsWith(0x50, 0x4b, 0x03, 0x04) || startsWith(0xd0, 0xcf, 0x11, 0xe0)) {
    return { refused: 'Ez táblázatkezelő munkafüzete (például .xlsx), nem szöveges táblázat. A táblázatkezelőben '
      + 'mentsd el CSV-ként (Excelben: „CSV UTF-8”), és azt importáld.' };
  }
  // Excel's "Unicode text" is tab-separated UTF-16, with a byte order mark.
  if (startsWith(0xff, 0xfe)) return { text: new TextDecoder('utf-16le').decode(bytes) };
  if (startsWith(0xfe, 0xff)) return { text: new TextDecoder('utf-16be').decode(bytes) };
  if (bytes.includes(0)) {
    return { refused: 'Ez nem szöveges fájl. A táblázatot egy táblázatkezelőben CSV-ként kell menteni.' };
  }
  try {
    // Drops a UTF-8 byte order mark, which Excel's "CSV UTF-8" writes.
    return { text: new TextDecoder('utf-8', { fatal: true }).decode(bytes) };
  } catch {
    // Not UTF-8: Hungarian Excel's plain CSV is Windows-1250, and a file in
    // another single-byte encoding at least keeps its ASCII.
    const text = new TextDecoder('windows-1250').decode(bytes);
    // A file with UTF-8 accents as well is two encodings joined, or a UTF-8
    // one with a stray byte: read whole as Windows-1250, every UTF-8 accent
    // in it comes out garbled, so say where it broke. A real Windows-1250
    // file has no UTF-8 sequence to find, and is not worded about.
    const broke = utf8Break(bytes);
    if (broke === undefined || !broke.multibyte) return { text };
    return { text, warning: `A fájl ${lineAt(bytes, broke.offset)}. sorában olyan bájt van, amely nem UTF-8, pedig `
      + 'máshol UTF-8 ékezetes betűk vannak benne. Ezért az egészet Windows-1250-ként olvastuk, így az ékezetes '
      + 'betűk hibásan kerülhettek be. Ellenőrizd a neveket, és a fájlt egységesen UTF-8-ban mentve importáld '
      + 'újra.' };
  }
}

// A CSV quotes as a CSV does: a cell holding the separator, a quote or a line
// break comes quoted, and a quote inside an unquoted cell is the cell's own.
// Tab-separated text quotes nothing: every cell is read as it is written, as
// the export writes it (`teamTableCell`). Every line ending, mixed: a bare
// `\r` is the old Mac one, which Excel for Mac's "CSV (Macintosh)" writes.
const LINE_ENDINGS = ['\r\n', '\n', '\r'];

/** A tab-separated cell as Excel writes one holding a comma or a quote:
 *  wrapped in quotes, with its own doubled. The import keeps it as it is, so
 *  it is only pointed out. `"Pi"` alone is not one: the export writes that
 *  for a team called so, and it must come back the same. */
const looksSpreadsheetQuoted = (cell: string) =>
  cell.length >= 2 && cell.startsWith('"') && cell.endsWith('"') && /,|""/.test(cell.slice(1, -1));
const parseOptions = (separator: Separator) => ({
  delimiter: separator.separator, relax_quotes: true, relax_column_count: true, record_delimiter: LINE_ENDINGS,
  ...separator.separator === '\t' ? { quote: false } : {},
});

/** The header's cells as `separator` splits them, or the whole line as one
 *  cell when it does not parse that way. */
function headerCells(firstLine: string, separator: Separator): string[] {
  try {
    return parse(firstLine, parseOptions(separator))[0] ?? [];
  } catch {
    return [firstLine];
  }
}

/** The separator whose split of the header names the most known columns; with
 *  none named, the first that splits it at all. */
function separatorOf(firstLine: string): Separator | undefined {
  const known = (cells: string[]) => cells.filter(cell => COLUMNS.some(name => headerKey(name) === headerKey(cell))).length;
  const split = SEPARATORS.map(separator => ({ separator, cells: headerCells(firstLine, separator) }))
    .filter(({ cells }) => cells.length > 1);
  return split.reduce<typeof split[number] | undefined>(
    (best, each) => best === undefined || known(each.cells) > known(best.cells) ? each : best, undefined)?.separator;
}

interface TableRow { line: number, cells: string[] }

/** The file's header and rows, each row with the line it starts on, or why it
 *  cannot be read as a table. */
function readTable(text: string):
  { separator: Separator, header: string[], rows: TableRow[] } | { refused: string[] } {
  const firstLine = text.split(/\r\n|\n|\r/, 1)[0] ?? '';
  const separator = separatorOf(firstLine);
  if (separator === undefined) {
    // A header that is one cell lacks every column, even when it names them
    // all: the separator is the one thing to say about it.
    if (firstLine.trim() !== '') {
      return { refused: ['A fejlécben nincs elválasztó: az oszlopokat tabulátorral, pontosvesszővel vagy vesszővel '
        + 'kell elválasztani, nem szóközzel.', `A fájl első sora: „${firstLine.trim()}”`] };
    }
    return { separator: SEPARATORS[0], header: [], rows: [] };
  }
  let read: Records;
  try {
    // The typings leave out what `info` makes of each record.
    read = parse(text, { ...parseOptions(separator), info: true }) as unknown as Records;
  } catch (e) {
    if (!(e instanceof CsvError)) throw e;
    // The one way a CSV fails as a whole: a quote that opens a cell and
    // never closes, so the cell would run to the end. Tab-separated text,
    // read without quotes, cannot.
    const end = typeof e.lines === 'number' ? `, így a fájl ${e.lines}. soráig tartana` : '';
    return { refused: [`Egy idézőjellel kezdődő mező nincs lezárva${end}. Egy mezőt kezdő idézőjelet egy másiknak `
      + 'kell lezárnia; idézőjel a mezőben kettőzve írható.'] };
  }
  return tableOf(separator, read);
}

type Records = { record: string[], info: { lines: number } }[];

function tableOf(separator: Separator, records: Records) {
  // `info.lines` is the line a record ends on, so the next one starts after it.
  const rows = records.map(({ record }, index) => ({
    line: index === 0 ? 1 : records[index - 1].info.lines + 1,
    // A line break or a tab inside a CSV's quoted cell would split the row it
    // is written back to in the export, and has no place in a name anyway.
    cells: record.map(cell => cell.replace(/[\t\r\n]+/g, ' ')),
  }));
  const [header, ...body] = rows;
  return { separator, header: header?.cells ?? [], rows: body };
}

/** Where each known column is in the file, or the reason the header cannot be
 * read. A column the header does not name reads as blank. */
/** The columns of `header` the import reads, of `columns`, and the ones it does not know. */
function readHeader(header: string[], columns: readonly Column[]):
  { positions: Partial<Record<Column, number>>, unknown: string[] } | { refused: string } {
  const positions: Partial<Record<Column, number>> = {};
  const unknown: string[] = [];
  header.forEach((cell, index) => {
    const column = columns.find(name => headerKey(name) === headerKey(cell));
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
  teamName: 'már van ilyen nevű résztvevő ebben a versenyben',
  // The other column of the same constraint, which postgres names too.
  competitionId: 'már van ilyen nevű résztvevő ebben a versenyben',
  teamId: 'már van ilyen ID-jú résztvevő',
  joinCode: 'már van ilyen belépőkódú résztvevő',
  credentials: 'már van ilyen Credentials-ű résztvevő',
};
const INVALID_TEXT: Record<string, string> = {
  teamName: 'a név (Teamname) túl hosszú (legfeljebb 255 karakter)',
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

/** How many codes a new team is drawn before its row fails: ten digits
 *  repeat one of the codes already there rarely, and twice running hardly
 *  ever, but a server that keeps its teams for years holds ever more. */
const CODE_DRAWS = 5;

/** Whether the database refused a team only for its join code being another's. */
function repeatsJoinCode(err: unknown): boolean {
  return err instanceof ValidationError && err.errors.length > 0
    && err.errors.every(item => item.validatorKey === 'not_unique' && item.path === 'joinCode');
}

function generateLoginCode() {
  return `${randomDigits(3)}-${randomDigits(4)}-${randomDigits(3)}`;
}
export async function import_teams_from_file_locally(
  teams: TeamsRepository, filename: string, competitionSource: Pick<CompetitionSource, 'listCompetitions'>,
) {
  const { successful, existing, updated, failed, export_table, logs } =
    await import_teams_from_file(teams, filename, competitionSource);
  for (let i = 0; i < logs.value.length; i++) {
    console[logs.sev[i]](logs.value[i]);
  }
  // stderr, like the row messages above: stdout is the export alone.
  console.error(`Összesen ${successful} résztvevő került be, ${existing} már szerepelt (${updated} frissült), ${failed} sor hibás.`);
  export_table.unshift([...COLUMNS]);
  // The export goes to stdout, and the caller's shell writes it to a file
  // (DEPLOYMENT.md § 7). So the file is the host user's own, whatever uid the
  // container runs as. Waits for the write, because the caller exits as soon as
  // this returns, and a write to a pipe is asynchronous.
  const text = `${export_table.map(row => row.map(teamTableCell).join('\t')).join('\n')}\n`;
  await new Promise<void>((resolve, reject) => {
    process.stdout.write(text, error => { if (error) reject(error); else resolve(); });
  });
}

/** What an importer other than the organisers may not do. */
export interface ImportLimits {
  /** Only the Teamname and Competition columns are read, and any other is
   *  left out without a word. A new team's ID, Login Code and Credentials are
   *  then the server's to make, so no one picks another team's secrets or
   *  probes for one that is taken, and a team already there is left as it is.
   *  The export's Credentials column is left blank: they are the team's own
   *  browser's, which gets them at login. */
  nameAndCompetitionOnly?: boolean;
  /** How many new teams the file may add; the rows past it are refused. */
  newTeams?: number;
  /** Whether a team already there that the file names counts as used now, its
   *  `updatedAt` moved though nothing else in it changes. */
  touchExisting?: boolean;
}

export async function import_teams_from_file(
  teams: TeamsRepository, filename: string, competitionSource: Pick<CompetitionSource, 'listCompetitions'>,
  { nameAndCompetitionOnly = false, newTeams = Infinity, touchExisting = false }: ImportLimits = {},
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


  const export_table: string[][] = [];
  const decoded = decodeTeamsFile(readFileSync(filename));
  if ('refused' in decoded) {
    onerror(`Egy résztvevő sem került be. ${decoded.refused}`);
    return { successful: 0, existing: 0, updated: 0, failed: 0, export_table, logs };
  }
  if (decoded.warning !== undefined) onwarn(decoded.warning);
  const table = readTable(decoded.text);
  if ('refused' in table) {
    const [first, ...rest] = table.refused;
    onerror(`Egy résztvevő sem került be. ${first}`);
    rest.forEach(onerror);
    return { successful: 0, existing: 0, updated: 0, failed: 0, export_table, logs };
  }
  const { separator, header } = table;
  const read = readHeader(header, nameAndCompetitionOnly ? REQUIRED : COLUMNS);
  if ('refused' in read) {
    onerror(`Egy résztvevő sem került be. ${read.refused}`);
    onerror(`A fájl első sora: ${header.map(cell => cell.trim()).join(', ')}`);
    onerror(nameAndCompetitionOnly
      ? 'Oszlopok, tetszőleges sorrendben: Teamname és Competition, a verseny azonosítója; a többi kimarad.'
      : 'Oszlopok, tetszőleges sorrendben: Teamname és Competition (kötelező, a Competition a verseny '
      + 'neve, például 20 online C, vagy az azonosítója); Email, Other, ID, Login Code, Credentials, Opens At és Closes At (elhagyható; '
      + 'az ID-t, a Login Code-ot és a Credentials-t ilyenkor a szerver generálja, az Opens At és a Closes At a résztvevő '
      + 'saját indítási ablaka a versenyé helyett).');
    return { successful: 0, existing: 0, updated: 0, failed: 0, export_table, logs };
  }
  if (read.unknown.length > 0 && !nameAndCompetitionOnly) {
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
  const unchangedIds: string[] = [];
  const updated: string[] = [];
  const quotedLines: number[] = [];
  // `line` is the file's own line number, header included, as an editor shows it.
  for (const { line, cells: row } of table.rows) {
    // A blank line is what an editor leaves between blocks or at the end.
    if (row.every(column => column.trim() === '')) {
      continue;
    }
    // A line with text and no separator is not a row with blank columns: it
    // is a row separated by spaces, which cannot be split safely — a team
    // name holds spaces of its own.
    if (row.length === 1) {
      onerror(`${line}. sor: nincs benne ${separator.name} („${row[0].trim()}”), az oszlopokat a fejléchez `
        + `hasonlóan ${separator.by} kell elválasztani, nem szóközzel.`);
      failed++;
      continue;
    }
    // Trim: a cell may be padded. A column the
    // header leaves out, or a row ending before it, reads as blank, so a team
    // with no Email or Other is stored with empty strings.
    const cell = (column: Column) => {
      const position = positions[column];
      return position === undefined ? '' : (row[position] ?? '').trim();
    };
    if (separator.separator === '\t' && COLUMNS.some(column => looksSpreadsheetQuoted(cell(column)))) {
      quotedLines.push(line);
    }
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
      onerror(`${where}: hiányzik a név (Teamname).`);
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
        onerror(`${where}: már van ilyen nevű résztvevő, de más ${differs.join(', ')} értékkel.`);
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
        unchangedIds.push(there.teamId);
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

    if (ok && successful >= newTeams) {
      onerror(`${where}: legfeljebb ${newTeams} új résztvevő kerülhet be, ez már nem fér el.`);
      ok = false;
    }

    if (teamId === "") {
      teamId = randomUUID();
    }

    // A code the server makes is drawn again where it repeats another team's.
    const drawnCode = login_code === "";
    if (drawnCode) {
      login_code = generateLoginCode();
    }

    if (credentials === "") {
      credentials = randomUUID();
    }

    if (ok && into !== null && !('refused' in into)) {
      try {
        for (let draw = 1; ; draw++) {
          try {
            await teams.insertTeam({
              teamname, competitionId: into.id, email, other,
              startWindow, teamId,
              joinCode: login_code, credentials,
            });
            break;
          } catch (err) {
            if (!(drawnCode && draw < CODE_DRAWS && repeatsJoinCode(err))) throw err;
            login_code = generateLoginCode();
          }
        }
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
        teamId, login_code, nameAndCompetitionOnly ? '' : credentials, startWindow?.opensAt ?? '', startWindow?.closesAt ?? ''];
      export_table.push(row_to_export);
      successful++;
    } else {
      failed++;
    }
  }

  if (touchExisting) await teams.touchTeams(unchangedIds);

  if (quotedLines.length > 0) {
    const more = quotedLines.length > NAMED_EXISTING ? ` és még ${quotedLines.length - NAMED_EXISTING}` : '';
    onwarn(`${quotedLines.slice(0, NAMED_EXISTING).map(line => `${line}.`).join(', ')}${more} sor: idézőjelek közti mező, ahogy egy táblázatkezelő `
      + 'tabulátorral tagolt mentése írja. Tabulátorral tagolt fájlban az idézőjel a mező része, és így is olvastuk be. '
      + 'Ha nem az, a táblázatot CSV-ként mentve importáld.');
  }

  const names = (teams: string[]) => teams.slice(0, NAMED_EXISTING).join(', ')
    + (teams.length > NAMED_EXISTING ? ` és még ${teams.length - NAMED_EXISTING}` : '');
  // First, so the rows that did go wrong are not read as part of them.
  if (unchanged.length > 0) {
    logs.value.unshift(`${unchanged.length} résztvevő már szerepelt, változatlanul: ${names(unchanged)}.`);
    logs.sev.unshift('warn');
  }
  if (updated.length > 0) {
    logs.value.unshift(`${updated.length} résztvevő már szerepelt, a fájl szerint frissült: ${names(updated)}.`);
    logs.sev.unshift('warn');
  }

  return { successful, existing: unchanged.length + updated.length, updated: updated.length, failed, export_table, logs };
}

interface UploadedFile { filepath: string }

/** Runs `importFile` on the one file a multipart request uploaded as `file`,
 *  and deletes every upload after. Its name is not checked: the importer reads
 *  what the file holds, and says so when that is no table (`decodeTeamsFile`). */
export async function withUploadedTeams<T>(ctx: Server.AppCtx, importFile: (filepath: string) => Promise<T>): Promise<T> {
  // boardgame.io's context leaves the request untyped; this is what koa-body
  // puts there: one file per field, or a list when a field is sent twice.
  const files = ctx.request.files as Record<string, UploadedFile | UploadedFile[] | undefined> | undefined;
  try {
    const file = files?.file ?? refuse(ctx, 400, "IMPORT_NO_FILE", 'No files uploaded!');
    if (Array.isArray(file)) {
      refuse(ctx, 400, "IMPORT_MULTIPLE_FILES", 'Multiple files are not supported.');
    }
    return await importFile(file.filepath);
  } finally {
    // Every field, not only `file`: formidable writes whatever is uploaded.
    const uploaded = Object.values(files ?? {}).flat().filter(f => f !== undefined);
    await Promise.all(uploaded.map(f => unlink(f.filepath).catch(() => undefined)));
  }
}

/** koa-body's `onError` for a teams upload. */
export const refuseTeamsUpload = refuseUpload({ tooLarge: "IMPORT_TOO_LARGE", empty: "IMPORT_EMPTY_FILE" });
