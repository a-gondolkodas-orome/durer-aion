import { I18nError } from "common-frontend/core";

// The backup round's two functions (docs/DEPLOYMENT.md § The backup round's
// endpoint): a build given their addresses is the backup page, any other build
// asks nobody and uploads nothing.
const loginUrl = () => import.meta.env.VITE_BACKUP_LOGIN_URL;
const uploadUrl = () => import.meta.env.VITE_BACKUP_UPLOAD_URL;
export const servesBackup = () => !!loginUrl();

// How long a login keeps trying. The login function answers two teams at a
// time and turns the rest away at once, so when a round opens a first try is
// often refused.
const LOGIN_DEADLINE_MS = 12_000;
const UPLOAD_TIMEOUT_MS = 20_000;

// Returns the key as written: `npm run i18n:check` finds the keys in use by the name `t`.
const t = (key: string) => key;

export interface BackupLogin {
  teamId: string;
  teamName: string;
  competitionId: string;
  token: string;
}

/// What the function answered: its body's fields, none when AWS answered in its
/// place. Throws when no answer came, a throttled one included, which the
/// browser may withhold from the page.
async function post(url: string, body: object, timeoutMs: number) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const parsed: unknown = await response.json().catch(() => null);
  const fields = typeof parsed === "object" && parsed !== null ? parsed as Record<string, unknown> : {};
  return { ok: response.ok, status: response.status, fields };
}

const isLogin = (fields: Record<string, unknown>): fields is Record<string, unknown> & BackupLogin =>
  [fields.teamId, fields.teamName, fields.competitionId, fields.token].every(field => typeof field === "string");

export async function backupLogin(code: string): Promise<BackupLogin> {
  const deadline = Date.now() + LOGIN_DEADLINE_MS;
  for (let waitMs = 500; ; waitMs *= 2) {
    try {
      const { ok, fields } = await post(loginUrl() ?? "", { code }, Math.max(1, deadline - Date.now()));
      if (ok && isLogin(fields)) return fields;
      if (fields.error === "WRONG_CODE") throw new I18nError(t("login.error.wrongid"));
      if (fields.error === "ROUND_CLOSED") throw new I18nError(t("login.error.roundClosed"));
      if (fields.error === "RATE_LIMITED") {
        throw new I18nError(t("login.error.rateLimited"), { params: { minutes: Math.ceil(Number(fields.retryAfter) / 60) || 10 } });
      }
    } catch (error) {
      if (error instanceof I18nError) throw error;
    }
    // Spread out, so the teams turned away together do not come back together.
    const pause = waitMs * (0.5 + Math.random());
    if (Date.now() + pause >= deadline) throw new I18nError(t("login.error.unreachable"));
    await new Promise(resolve => setTimeout(resolve, pause));
  }
}

/// `refused`: the function will never take this file. `retry` covers the rest,
/// and may write a file twice when only the answer was lost: the two have the
/// same name after the time of arrival.
export type UploadOutcome = "sent" | "bad-token" | "refused" | "retry";

export async function backupUpload(file: { token: string, name: string, content: string }): Promise<UploadOutcome> {
  try {
    const { ok, status } = await post(uploadUrl() ?? "", { token: file.token, name: file.name, content: file.content }, UPLOAD_TIMEOUT_MS);
    if (ok || status === 409) return "sent";
    if (status === 401) return "bad-token";
    return status === 400 || status === 413 ? "refused" : "retry";
  } catch {
    return "retry";
  }
}
