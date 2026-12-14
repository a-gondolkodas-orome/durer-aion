import type * as Router from '@koa/router';
import type { Server } from 'boardgame.io';
import type { DefaultState } from 'koa';
import koaBody from 'koa-body';
import { readFile, unlink } from 'node:fs/promises';
import type { ApiErrorCode } from 'schemas';
import { apiErrorBody, refuse } from './api_error';
import type { TeamsRepository } from './db';
import {
  IMAGE_DAILY_BYTES, IMAGE_DAILY_UPLOADS, IMAGE_MAX_BYTES, type ImageUploads, imageKey, imageKind, isUnsafeSvg,
} from './image_upload';

// The image routes, which the organisers' `/team/admin/images` and a teacher's
// `/teacher/images` share: they differ in who is let in, which folder of the
// bucket an upload goes to, and a teacher's own daily limit.

/** Where one request's upload goes, ending in `/`, and the daily limit of
 *  that folder alone, on top of the server's. Undefined: this server takes no
 *  uploads from this uploader. */
export interface ImageFolder {
  prefix: string;
  daily?: { uploads: number, bytes: number };
}

const DAY_MS = 24 * 60 * 60 * 1000;

function off(ctx: Server.AppCtx): never {
  return refuse(ctx, 404, "IMAGE_UPLOAD_OFF", 'This server takes no image uploads.');
}

/**
 * Adds `GET path`, whether the editor offers its upload button and the
 * largest file it may send, and `POST path`: one image as the multipart field
 * `file`, answered with its public URL. Both go behind `auth`, whose state
 * `folderOf` reads. An upload is refused unless its bytes are a PNG, JPEG,
 * WebP or a safe SVG (`image_upload.ts`) of at most `IMAGE_MAX_BYTES`, and
 * while both the server and the folder are within their daily limits.
 * Nothing is saved to a problem: the editor puts the URL in its form.
 * `auth` comes first, so nothing parses a body before the login is checked
 * (admin_session.test.ts holds every admin route to that).
 */
export function addImageRoutes(
  router: Router<DefaultState, Server.AppCtx>,
  path: string,
  auth: Router.Middleware<DefaultState, Server.AppCtx>,
  teams: TeamsRepository,
  images: ImageUploads | undefined,
  folderOf: (state: unknown) => ImageFolder | undefined,
) {
  router.get(path, auth, apiErrorBody, (ctx) => {
    ctx.body = { enabled: images !== undefined && folderOf(ctx.state) !== undefined, maxBytes: IMAGE_MAX_BYTES };
  });

  router.post(path, auth, apiErrorBody, async (ctx, next) => {
    // Before koa-body, so a server without uploads writes no file to disk.
    if (images === undefined || folderOf(ctx.state) === undefined) off(ctx);
    await next();
  }, koaBody({
    multipart: true,
    formidable: { maxFileSize: IMAGE_MAX_BYTES },
    onError: (error, ctx) => {
      // formidable's codes for a file, or files together, over its limit.
      const { code } = error as Error & { code?: unknown };
      if (code === 1016 || code === 1009) {
        // `refuse`'s answer: koa-body's context is not boardgame.io's type.
        ctx.throw(413, `An image is at most ${IMAGE_MAX_BYTES} bytes.`, { code: "IMAGE_TOO_LARGE" satisfies ApiErrorCode });
      }
      throw error;
    },
  }), async (ctx) => {
    try {
      // Checked before koa-body already; this narrows both for the code below.
      const folder = folderOf(ctx.state);
      if (images === undefined || folder === undefined) off(ctx);
      const { file } = ctx.request.files ?? {};
      if (file === undefined) refuse(ctx, 400, "IMAGE_NO_FILE", 'No file uploaded.');
      if (Array.isArray(file)) refuse(ctx, 400, "IMAGE_MULTIPLE_FILES", 'One image at a time.');
      const bytes = new Uint8Array(await readFile(file.filepath));
      if (bytes.length > IMAGE_MAX_BYTES) {
        refuse(ctx, 413, "IMAGE_TOO_LARGE", `An image is at most ${IMAGE_MAX_BYTES} bytes.`);
      }
      const kind = imageKind(bytes)
        ?? refuse(ctx, 415, "IMAGE_UNSUPPORTED_TYPE", 'Only PNG, JPEG, WebP and SVG images are taken.');
      if (kind.extension === 'svg' && isUnsafeSvg(bytes)) {
        refuse(ctx, 400, "IMAGE_UNSAFE_SVG", 'The SVG holds a script, embedded HTML or a reference outside itself.');
      }
      const now = new Date();
      const since = new Date(now.getTime() - DAY_MS);
      const limits = [
        { recent: await teams.imageUploadsSince(since), uploads: IMAGE_DAILY_UPLOADS, bytes: IMAGE_DAILY_BYTES },
        ...folder.daily === undefined ? []
          : [{ recent: await teams.imageUploadsSince(since, folder.prefix), ...folder.daily }],
      ];
      if (limits.some(({ recent, uploads, bytes: most }) => recent.count >= uploads || recent.bytes + bytes.length > most)) {
        refuse(ctx, 429, "IMAGE_DAILY_LIMIT", 'The upload limit of the last 24 hours is reached.');
      }
      const key = imageKey(folder.prefix, bytes, kind);
      await images.store.put(key, bytes, kind.contentType);
      await teams.recordImageUpload(key, bytes.length, now);
      ctx.body = { url: `${images.publicUrl}${key}` };
    } finally {
      const uploaded = Object.values(ctx.request.files ?? {}).flat();
      await Promise.all(uploaded.map(f => unlink(f.filepath).catch(() => undefined)));
    }
  });
}
