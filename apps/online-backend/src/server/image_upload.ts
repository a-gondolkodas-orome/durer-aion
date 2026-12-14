import { createHash } from 'node:crypto';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

// The problem editor's image upload (#825): an organiser's file, checked here,
// goes to the S3 bucket CloudFront serves, and the editor gets its URL. What
// the AWS side allows and how it is kept cheap is in docs/DEPLOYMENT.md
// § *Image uploads*; this file is the server's half of the limits.

/** The largest image accepted. Under nginx's default 1 MB request body, with
 *  room for the multipart envelope, so the server's refusal is the one an
 *  organiser sees. A relay figure is tens of kilobytes; the Hungarian message
 *  for `IMAGE_TOO_LARGE` names this number. */
export const IMAGE_MAX_BYTES = 900 * 1024;

/** What one server may upload in any 24 hours, teachers' uploads included.
 *  Far above an organiser's busiest day, and far below anything that shows on
 *  the bill: it bounds what a leaked admin password can do. */
export const IMAGE_DAILY_UPLOADS = 200;
export const IMAGE_DAILY_BYTES = 50 * 1024 * 1024;

/** What one teacher may upload in any 24 hours, within the server's limit: a
 *  relay's figures several times over, and a quarter of the server's, so one
 *  teacher's link in the wrong hands leaves the rest their uploads. */
export const IMAGE_TEACHER_DAILY_UPLOADS = 50;
export const IMAGE_TEACHER_DAILY_BYTES = 10 * 1024 * 1024;

export interface ImageKind {
  extension: 'png' | 'jpg' | 'webp' | 'svg';
  contentType: string;
}

function startsWith(bytes: Uint8Array, prefix: readonly number[], at = 0): boolean {
  return prefix.every((byte, index) => bytes[at + index] === byte);
}

const ascii = (text: string) => [...text].map(char => char.charCodeAt(0));

// Whatever may come before an SVG's root: a byte order mark, an XML
// declaration, comments and a doctype without an internal subset.
const SVG_ROOT = /^\uFEFF?(?:\s|<\?xml[^>]*\?>|<!--[\s\S]*?-->|<!DOCTYPE[^>[]*>)*<svg[\s>]/i;

/** What the file is, read from its bytes rather than its name or the type the
 *  browser declared: undefined for anything but PNG, JPEG, WebP and SVG. */
export function imageKind(bytes: Uint8Array): ImageKind | undefined {
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return { extension: 'png', contentType: 'image/png' };
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return { extension: 'jpg', contentType: 'image/jpeg' };
  if (startsWith(bytes, ascii('RIFF')) && startsWith(bytes, ascii('WEBP'), 8)) return { extension: 'webp', contentType: 'image/webp' };
  const text = svgText(bytes);
  if (text !== undefined && SVG_ROOT.test(text)) return { extension: 'svg', contentType: 'image/svg+xml' };
  return undefined;
}

function svgText(bytes: Uint8Array): string | undefined {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return undefined;
  }
}

// What an SVG may not hold. In an `<img>`, which is how a team sees it, none
// of it runs; opened on its own URL, it would, and CloudFront sends no
// Content-Security-Policy to stop it (docs/DEPLOYMENT.md § *Image uploads*).
// A figure needs none of it, so such a file is refused rather than cleaned: a
// reference to anything but a `#fragment` of the file itself or an embedded
// PNG or JPEG, which pdftocairo writes for a TikZ fading; a script, an event
// handler or an animation, which can set a link; embedded HTML; entities,
// which can expand without bound; and a backslash or `image-set(`, with which
// CSS reaches outside without writing `url(`.
// The patterns read the text as written, so what XML would turn into something
// else before the browser reads it is refused too: a namespace but SVG's and
// xlink's, which makes `<iframe>` HTML without a `<foreignObject>`; a prefixed
// element, as `<h:script>` is a script; and a character reference, as
// `u&#x72;l(` is `url(`.
const UNSAFE_SVG = [
  /\sxmlns(?::[\w.-]+)?\s*=\s*(["'])(?!(?:http:\/\/www\.w3\.org\/2000\/svg|http:\/\/www\.w3\.org\/1999\/xlink)\1)/,
  /<\/?[a-z_][\w.-]*:/i,
  /&#/,
  /<script/i,
  /\son[a-z]+\s*=/i,
  /<(?:set|animate[a-z]*)\b/i,
  /<foreignObject/i,
  /<!ENTITY/i,
  // The lookaheads also exclude a quote and a space, so that backtracking the
  // optional quote or the spaces cannot step around a `#`.
  /href\s*=\s*(?:"\s*|'\s*)(?![#\s]|data:image\/(?:png|jpeg);base64,)/i,
  /url\(\s*(?:"\s*|'\s*)?(?![#\s"'])/i,
  /@import/i,
  /\\/,
  /image-set\(/i,
];

/** Whether an SVG holds anything `UNSAFE_SVG` refuses. */
export function isUnsafeSvg(bytes: Uint8Array): boolean {
  const text = svgText(bytes) ?? '';
  return UNSAFE_SVG.some(pattern => pattern.test(text));
}

/** The object's key: named by its content, so the same file twice is one
 *  object, and an object never changes under a URL CloudFront has cached. */
export function imageKey(prefix: string, bytes: Uint8Array, kind: ImageKind): string {
  return `${prefix}${createHash('sha256').update(bytes).digest('hex').slice(0, 32)}.${kind.extension}`;
}

export interface ImageStore {
  put(key: string, bytes: Uint8Array, contentType: string): Promise<void>;
}

export interface ImageUploadConfig {
  bucket: string;
  region: string;
  /** Where in the bucket uploads go: `admin/` on a competition server, `dev/`
   *  on a developer's machine, whose uploads the bucket deletes after 30 days. */
  prefix: string;
  /** What serves the bucket, ending in `/`: an object's URL is this and its key. */
  publicUrl: string;
  accessKeyId: string;
  secretAccessKey: string;
  /** Where teachers' uploads go, each teacher's in a folder of their id under
   *  it, on a server with `TEACHER_ACCOUNTS=on`: `defaultTeacherPrefix` unless
   *  `IMAGE_UPLOAD_TEACHER_PREFIX` says otherwise. */
  teacherPrefix: string;
}

/** The settings that come all or none, and the variable each is read from. Not AWS's own
 *  `AWS_ACCESS_KEY_ID`: a developer may have their own key set under that
 *  name, and it must not stand in for the narrow one uploads are meant to use. */
const ENV_NAMES = {
  bucket: 'IMAGE_UPLOAD_BUCKET',
  region: 'IMAGE_UPLOAD_REGION',
  prefix: 'IMAGE_UPLOAD_PREFIX',
  publicUrl: 'IMAGE_UPLOAD_PUBLIC_URL',
  accessKeyId: 'IMAGE_UPLOAD_ACCESS_KEY_ID',
  secretAccessKey: 'IMAGE_UPLOAD_SECRET_ACCESS_KEY',
} as const satisfies Record<Exclude<keyof ImageUploadConfig, 'teacherPrefix'>, string>;

const TEACHER_PREFIX_NAME = 'IMAGE_UPLOAD_TEACHER_PREFIX';

/** One folder or two, each ending in `/`: nothing in it is a LIKE wildcard
 *  (`imageUploadsSince`) or reaches outside the bucket's folders. */
const FOLDER = /^(?:[a-z0-9][a-z0-9-]*\/){1,2}$/;

/** `teacher/` beside the organisers' `admin/`, and within any other prefix,
 *  such as `dev/teacher/`: a key whose rights cover a scratch folder alone
 *  can then write teachers' uploads too, and the folder's expiry covers them. */
export function defaultTeacherPrefix(prefix: string): string {
  return prefix === 'admin/' ? 'teacher/' : `${prefix}teacher/`;
}

/** The upload settings from the environment, or undefined with none of them
 *  set: the server then runs without uploads. Some but not all set is a
 *  mistake to stop at, not a server that quietly has no uploads. */
export function readImageUploadConfig(env: Record<string, string | undefined>): ImageUploadConfig | undefined {
  const values = Object.fromEntries(Object.entries(ENV_NAMES).map(([field, name]) => [field, env[name]?.trim() || undefined]));
  const missing = Object.entries(ENV_NAMES).filter(([field]) => values[field] === undefined).map(([, name]) => name);
  const teacherPrefix = env[TEACHER_PREFIX_NAME]?.trim() || undefined;
  if (missing.length === Object.keys(ENV_NAMES).length) {
    if (teacherPrefix !== undefined) throw new Error(`${TEACHER_PREFIX_NAME} is set without the other IMAGE_UPLOAD_ variables.`);
    return undefined;
  }
  if (missing.length > 0) throw new Error(`Image uploads are half configured: set ${missing.join(', ')} too, or none of the IMAGE_UPLOAD_ variables.`);
  const config = values as unknown as ImageUploadConfig;
  if (!/^[a-z0-9][a-z0-9-]*\/$/.test(config.prefix)) {
    throw new Error(`${ENV_NAMES.prefix} is one folder ending in /, such as admin/ or dev/: ${config.prefix}`);
  }
  if (!/^https:\/\/[^/]+\/$/.test(config.publicUrl)) {
    throw new Error(`${ENV_NAMES.publicUrl} is an https:// origin ending in /, such as https://d8mrh3m0zig2l.cloudfront.net/: ${config.publicUrl}`);
  }
  if (teacherPrefix !== undefined && !FOLDER.test(teacherPrefix)) {
    throw new Error(`${TEACHER_PREFIX_NAME} is one or two folders ending in /, such as teacher/ or dev/teacher/: ${teacherPrefix}`);
  }
  return { ...config, teacherPrefix: teacherPrefix ?? defaultTeacherPrefix(config.prefix) };
}

export function s3ImageStore(config: ImageUploadConfig): ImageStore {
  const client = new S3Client({
    region: config.region,
    credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey },
  });
  return {
    async put(key, bytes, contentType) {
      await client.send(new PutObjectCommand({
        Bucket: config.bucket,
        Key: key,
        Body: bytes,
        ContentType: contentType,
        // The key is the content's hash, so what is under it never changes.
        CacheControl: 'public, max-age=31536000, immutable',
      }));
    },
  };
}

/** What the upload route needs: where its objects go and are served from,
 *  and the store that puts them there. */
export interface ImageUploads {
  prefix: string;
  teacherPrefix: string;
  publicUrl: string;
  store: ImageStore;
}

export function imageUploads(config: ImageUploadConfig | undefined): ImageUploads | undefined {
  return config === undefined ? undefined : {
    prefix: config.prefix, teacherPrefix: config.teacherPrefix, publicUrl: config.publicUrl, store: s3ImageStore(config),
  };
}
