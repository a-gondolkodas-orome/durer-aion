import { createHmac } from 'node:crypto';

// Dashes a phone or a word processor puts in place of the hyphen.
const SEPARATORS = /[\s\-\u2010-\u2015\u2212]/g;

/** A join code in the form the importer writes, `111-2222-333`, from what a
 * team typed: spaces, other dashes or none at all; null if it cannot be one. */
export function normaliseCode(typed: string): string | null {
  const digits = typed.replace(SEPARATORS, '');
  if (!/^[0-9]{10}$/.test(digits)) return null;
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
}

/** What teams.json keys a team by: the code is never stored, and without the
 * pepper, which only the login function holds, the file gives no code away. */
export function codeHash(pepper: string, normalisedCode: string): string {
  return createHmac('sha256', pepper).update(normalisedCode).digest('hex');
}
