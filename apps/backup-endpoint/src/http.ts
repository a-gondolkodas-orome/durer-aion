/** The part of a Lambda function URL request (payload format 2.0) read here. */
export interface UrlEvent {
  /** `sourceIp` is the address the connection came from, as AWS saw it: no
   * header the caller sends changes it. */
  requestContext: { http: { method: string, sourceIp?: string } };
  body?: string;
  isBase64Encoded?: boolean;
}

/** A function URL response. CORS headers are the function URL's to add, from
 * its own configuration, so none are set here. */
export interface UrlResult {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
}

/** One line of a function's log. Never a join code, a token or file content. */
export type Log = (entry: Record<string, string | number>) => void;

export const consoleLog: Log = entry => { console.log(JSON.stringify(entry)); };

export function json(statusCode: number, body: object, headers: Record<string, string> = {}): UrlResult {
  return { statusCode, headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) };
}

/** The refusal the page reads: `error` is a fixed code, never what was sent. */
export const refuse = (statusCode: number, error: string) => json(statusCode, { error });

/** The JSON object a POST carries, or the response refusing it. The size is
 * checked before the body is decoded or parsed. */
export function readJsonObject(event: UrlEvent, maxBytes: number):
  { body: Record<string, unknown> } | { refused: UrlResult } {
  if (event.requestContext.http.method !== 'POST') return { refused: refuse(405, 'METHOD') };
  const raw = event.body ?? '';
  const bytes = event.isBase64Encoded ? Math.floor(raw.length * 3 / 4) : Buffer.byteLength(raw);
  if (bytes > maxBytes) return { refused: refuse(413, 'TOO_LARGE') };
  const text = event.isBase64Encoded ? Buffer.from(raw, 'base64').toString('utf8') : raw;
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return { refused: refuse(400, 'BAD_BODY') };
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { refused: refuse(400, 'BAD_BODY') };
  }
  return { body: body as Record<string, unknown> };
}
