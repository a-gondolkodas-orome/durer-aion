// vite/client's ImportMetaEnv types unlisted keys as `any`; merging in the keys
// this app reads is what makes env access typed (#367). A key is required when
// something always sets it — VITE_GIT_COMMIT_HASH via vite.config.ts — and
// optional when the code has a fallback for a build without it: a
// build without the VITE_BACKUP_* pair logs in its own test teams and uploads
// nothing; and a build without VITE_DRY_RUN_ROUND serves
// the rehearsed round.
interface ImportMetaEnv {
  readonly VITE_GIT_COMMIT_HASH: string;
  readonly VITE_BACKUP_LOGIN_URL?: string;
  readonly VITE_BACKUP_UPLOAD_URL?: string;
  readonly VITE_DRY_RUN_ROUND?: string;
}
