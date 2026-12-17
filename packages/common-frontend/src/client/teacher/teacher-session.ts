import type { TeacherClientRepository } from '../api-repository-interface';
import type { TeacherDto } from '../dto/TeamStateDto';

/** The token a teacher's link carries, `/tanar#<token>`, taken off the
 *  address so the back button and a copied address do not hold it; undefined
 *  for an address without one. The fragment keeps it out of the server's logs
 *  and the Referer already (#573). */
export function takeLinkToken(): string | undefined {
  const token = window.location.hash.slice(1);
  if (token === '') return undefined;
  const url = new URL(window.location.href);
  url.hash = '';
  window.history.replaceState(window.history.state, '', url);
  return token;
}

/** The teacher the page is for: the link's, logged in now, where the address
 *  carries one, else the session's, null for none. A link that fails throws,
 *  even with a session open: the teacher means the link. */
export async function teacherSession(repo: TeacherClientRepository): Promise<TeacherDto | null> {
  const token = takeLinkToken();
  return token === undefined ? await repo.getTeacher() : await repo.login(token);
}
