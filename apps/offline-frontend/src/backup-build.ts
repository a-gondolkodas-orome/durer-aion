import type { Plugin } from 'vite';

const JOIN_CODE = /\b\d{3}-\d{4}-\d{3}\b/g;
// The login field shows it as an example.
const PLACEHOLDER = '111-2222-333';

export const joinCodesIn = (text: string) => (text.match(JOIN_CODE) ?? []).filter(code => code !== PLACEHOLDER);

/** What a build given the backup endpoint's addresses must be: given both, with
 * no join code in it (#148), and not titled a rehearsal. Other builds pass. */
export function backupBuild(): Plugin {
  let backup = false;
  return {
    name: 'backup-build',
    configResolved({ env }) {
      const urls = ['VITE_BACKUP_LOGIN_URL', 'VITE_BACKUP_UPLOAD_URL'].filter(key => env[key]);
      if (urls.length === 1) throw new Error(`${urls[0]} is set alone: the backup page needs both VITE_BACKUP_* addresses`);
      backup = urls.length === 2;
    },
    transformIndexHtml: html => backup
      ? html.replace(/<title>.*<\/title>/, '<title>Dürer Verseny</title>').replace('fordulójának próbafelülete', 'fordulójának tartalék felülete')
      : html,
    generateBundle(_, bundle) {
      if (!backup) return;
      for (const file of Object.values(bundle)) {
        const text = file.type === 'chunk' ? file.code : typeof file.source === 'string' ? file.source : new TextDecoder('latin1').decode(file.source);
        // The code itself is not printed: the build log may be public.
        if (joinCodesIn(text).length > 0) throw new Error(`${file.fileName} holds a join code, which the backup page must not`);
      }
    },
  };
}
