import { createHash } from 'node:crypto';
import { PutObjectCommand, S3Client, S3ServiceException } from '@aws-sdk/client-s3';
import createDOMPurify from 'dompurify';
import { JSDOM } from 'jsdom';
import { IMAGE_CDN_HOST } from 'schemas';

// The problem editor's image upload (#825): an organiser's file, checked here,
// goes to the S3 bucket CloudFront serves, and the editor gets its URL. What
// the AWS side allows and how it is kept cheap is in docs/DEPLOYMENT.md
// § *Image uploads*; this file is the server's half of the limits.

/** The largest image accepted. Under nginx's default 1 MB request body, with
 *  room for the multipart envelope, so the server's refusal is the one an
 *  organiser sees. A relay figure is tens of kilobytes; the Hungarian message
 *  for `IMAGE_TOO_LARGE` names this number. */
export const IMAGE_MAX_BYTES = 900 * 1024;

/** The bytes one server may upload in any 24 hours, every folder's uploads
 *  included. Far above an organiser's busiest day, and far below anything that
 *  shows on the bill: it bounds what a leaked admin password can do. */
export const IMAGE_DAILY_BYTES = 200 * 1024 * 1024;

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
  if (text !== undefined && SVG_ROOT.test(text)) return { extension: 'svg', contentType: 'image/svg+xml; charset=utf-8' };
  return undefined;
}

function svgText(bytes: Uint8Array): string | undefined {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return undefined;
  }
}

// What an SVG may hold. In an `<img>`, which is how a team sees it, nothing in
// it runs; opened on its own URL, it would, and CloudFront sends no
// Content-Security-Policy to stop it (docs/DEPLOYMENT.md § *Image uploads*).
// So the file is parsed as XML, as the browser does, and DOMPurify's SVG
// allowlist judges the tree it gives: whatever DOMPurify would remove refuses
// the file, which is refused rather than cleaned.
//
// The hooks below add a rule that is not about scripts: a figure is
// self-contained. An `<img>` loads nothing from outside, so a figure that
// refers out would show teams less than its reviewers saw opening it, and what
// is outside could change after the review. Its links name only the file's own
// fragments, and its CSS no `url(` but to one, and no `@import`.

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

/** What `href` and `xlink:href` may name: a fragment of the file itself, or
 *  the PNG or JPEG pdftocairo embeds for a TikZ fading. */
const OWN_REFERENCE = /^\s*(?:#|data:image\/(?:png|jpeg);base64,)/i;

/** CSS, in a `<style>` or any attribute, that refers out of the file: the
 *  presentation attributes (`fill`, `mask`, `filter`…) take a `url(` as
 *  `style` does. */
const OUTSIDE_CSS = /url\((?!\s*["']?\s*#)|@import/i;

// The encoding an XML declaration names, which the browser decodes the file
// in. The checks read the file as UTF-8, so a file in another encoding could
// show them one text and the browser another: ISO-2022-JP's escapes, dropped
// by its decoder, would split `<script>` here and not there.
const DECLARED_ENCODING = /^\uFEFF?\s*<\?xml\s[^>]*?\bencoding\s*=\s*["']([^"']*)["']/i;

/** The browser's DOM and DOMPurify, built at the first SVG rather than at boot,
 *  since jsdom is slow to start. */
let checkSvgTree: ((text: string) => boolean) | undefined;

function svgTreeChecker(): (text: string) => boolean {
  const { window } = new JSDOM('');
  const purify = createDOMPurify(window);
  purify.setConfig({ USE_PROFILES: { svg: true, svgFilters: true },
    // `use` is DOMPurify's to refuse because it can load another file; the
    // hooks keep it to the file's own fragments, and pdftocairo draws every
    // glyph with one. Comments are harmless in XML.
    ADD_TAGS: ['use', '#comment'], IN_PLACE: true });
  let outside = false;
  purify.addHook('uponSanitizeElement', (node, data) => {
    if (data.tagName === 'style' && OUTSIDE_CSS.test(node.textContent ?? '')) outside = true;
  });
  purify.addHook('uponSanitizeAttribute', (_node, data) => {
    const isReference = /(?:^|:)href$/i.test(data.attrName);
    if (isReference ? !OWN_REFERENCE.test(data.attrValue) : OUTSIDE_CSS.test(data.attrValue)) outside = true;
  });
  return (text) => {
    // A file that is not well-formed has a `parsererror` root instead, in
    // another namespace; the browser shows no such file.
    const root = new window.DOMParser().parseFromString(text, 'image/svg+xml').documentElement;
    if (root?.namespaceURI !== SVG_NAMESPACE || root.localName !== 'svg') return true;
    outside = false;
    purify.sanitize(root);
    return outside || purify.removed.length > 0;
  };
}

/** Whether an SVG holds anything a figure may not: what DOMPurify removes, a
 *  reference out of the file, or an encoding but UTF-8. Anything before the
 *  root is held to `SVG_ROOT`, which leaves no room for a DTD of its own. */
export function isUnsafeSvg(bytes: Uint8Array): boolean {
  const text = svgText(bytes);
  if (text === undefined || !SVG_ROOT.test(text)) return true;
  const encoding = DECLARED_ENCODING.exec(text)?.[1];
  if (encoding !== undefined && encoding.toLowerCase() !== 'utf-8') return true;
  checkSvgTree ??= svgTreeChecker();
  return checkSvgTree(text);
}

/** The object's key: named by its content, so the same file twice is one
 *  object, and an object never changes under a URL CloudFront has cached. */
export function imageKey(prefix: string, bytes: Uint8Array, kind: ImageKind): string {
  return `${prefix}${createHash('sha256').update(bytes).digest('hex').slice(0, 32)}.${kind.extension}`;
}

export interface ImageStore {
  /** Stores a new object; one already under the key is left as it is. */
  put(key: string, bytes: Uint8Array, contentType: string): Promise<void>;
}

/** What serves the bucket: an object's URL is this and its key. */
export const IMAGE_PUBLIC_URL = `https://${IMAGE_CDN_HOST}/`;

/** What the upload routes need: where in the bucket uploads go, and the store
 *  that puts them there. */
export interface ImageUploads {
  /** `problems/` on a competition or teacher server, `dev/` on a developer's
   *  machine, whose uploads the bucket deletes after 30 days. */
  prefix: string;
  store: ImageStore;
}

/** One folder ending in `/`: nothing in it is a LIKE wildcard
 *  (`imageBytesSince`) or reaches outside the bucket's folders. */
const FOLDER = /^[a-z0-9][a-z0-9-]*\/$/;

/**
 * The upload settings from the environment, or undefined with no key set: the
 * server then runs without uploads. Half a key, or a folder without a key, is
 * a mistake to stop at, not a server that quietly has no uploads.
 *
 * The key is not AWS's own `AWS_ACCESS_KEY_ID`: a developer may have their own
 * key set under that name, and it must not stand in for the narrow one uploads
 * are meant to use. `IMAGE_UPLOAD_PREFIX` unset is `dev/`: a competition server
 * that forgets `problems/` is refused every upload, since its key may not write
 * `dev/`, rather than losing its images after 30 days.
 */
export function readImageUploads(env: Record<string, string | undefined>): ImageUploads | undefined {
  const read = (name: string) => env[name]?.trim() || undefined;
  const accessKeyId = read('IMAGE_UPLOAD_ACCESS_KEY_ID');
  const secretAccessKey = read('IMAGE_UPLOAD_SECRET_ACCESS_KEY');
  const prefix = read('IMAGE_UPLOAD_PREFIX');
  if (accessKeyId === undefined && secretAccessKey === undefined) {
    if (prefix !== undefined) {
      throw new Error('IMAGE_UPLOAD_PREFIX set without IMAGE_UPLOAD_ACCESS_KEY_ID and IMAGE_UPLOAD_SECRET_ACCESS_KEY.');
    }
    return undefined;
  }
  if (accessKeyId === undefined || secretAccessKey === undefined) {
    const missing = accessKeyId === undefined ? 'IMAGE_UPLOAD_ACCESS_KEY_ID' : 'IMAGE_UPLOAD_SECRET_ACCESS_KEY';
    throw new Error(`Image uploads are half configured: set ${missing} too, or neither half of the key.`);
  }
  if (prefix !== undefined && !FOLDER.test(prefix)) {
    throw new Error(`IMAGE_UPLOAD_PREFIX is one folder ending in /, such as problems/ or dev/: ${prefix}`);
  }
  return {
    prefix: prefix ?? 'dev/',
    store: s3Store(new S3Client({ region: 'eu-north-1', credentials: { accessKeyId, secretAccessKey } })),
  };
}

/** The `durerimages` bucket, the same for every server and developer, so not
 *  settings (docs/DEPLOYMENT.md § *Image uploads*). */
export function s3Store(client: S3Client): ImageStore {
  return {
    async put(key, bytes, contentType) {
      try {
        await client.send(new PutObjectCommand({
          Bucket: 'durerimages',
          Key: key,
          Body: bytes,
          ContentType: contentType,
          // The key is the content's hash, so what is under it never changes.
          CacheControl: 'public, max-age=31536000, immutable',
          IfNoneMatch: '*',
        }));
      } catch (error) {
        // 412 when the key is taken: by this same file, uploaded before.
        if (!(error instanceof S3ServiceException && error.$metadata.httpStatusCode === 412)) throw error;
      }
    },
  };
}
