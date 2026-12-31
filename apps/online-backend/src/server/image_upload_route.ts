import type * as Router from '@koa/router';
import type { Server } from 'boardgame.io';
import type { DefaultState } from 'koa';
import koaBody from 'koa-body';
import { readFile, unlink } from 'node:fs/promises';
import { apiErrorBody, refuse, refuseUpload } from './api_error';
import type { TeamsRepository } from './db';
import {
  IMAGE_DAILY_BYTES, IMAGE_MAX_BYTES, IMAGE_PUBLIC_URL, type ImageUploads, imageKey, imageKind, isUnsafeSvg,
} from './image_upload';

// The image routes, which the organisers' `/team/admin/images` and a teacher's
// `/teacher/images` share: they differ in who is let in, which folder of the
// bucket an upload goes to, whose it is recorded as, and a teacher's own daily limit.

/** Where one request's upload goes, a folder ending in `/`; who it is recorded
 *  as, null for the organisers; and the bytes a teacher alone may upload in a
 *  day, on top of the server's limit. */
export type ImageUploader = { prefix: string } & ({ createdBy: null } | { createdBy: string; dailyBytes: number });

const DAY_MS = 24 * 60 * 60 * 1000;

const TOO_LARGE = `An image is at most ${IMAGE_MAX_BYTES} bytes.`;

/**
 * Adds `GET path`, whether the editor offers its upload button, and, on a
 * server with uploads, `POST path`: one image as the multipart field `file`,
 * answered with its public URL; nothing is saved to a problem. Without
 * uploads the POST is not there, so no koa-body writes a file to disk. `auth`
 * comes first, so nothing parses a body before the login is checked
 * (admin_session.test.ts holds every admin route to that); `uploaderOf` reads
 * its state.
 */
export function addImageRoutes(
  router: Router<DefaultState, Server.AppCtx>,
  path: string,
  auth: Router.Middleware<DefaultState, Server.AppCtx>,
  teams: TeamsRepository,
  images: ImageUploads | undefined,
  uploaderOf: (images: ImageUploads, state: unknown) => ImageUploader,
) {
  router.get(path, auth, apiErrorBody, (ctx) => {
    ctx.body = { enabled: images !== undefined };
  });

  if (images === undefined) return;

  router.post(path, auth, apiErrorBody, koaBody({
    multipart: true,
    formidable: { maxFileSize: IMAGE_MAX_BYTES },
    onError: refuseUpload({ tooLarge: "IMAGE_TOO_LARGE" }, TOO_LARGE),
  }), async (ctx) => {
    try {
      const uploader = uploaderOf(images, ctx.state);
      // The editor sends one file; anything after it is ignored.
      const [file] = [ctx.request.files?.file ?? []].flat();
      if (file === undefined) refuse(ctx, 400, "IMAGE_NO_FILE", 'No file uploaded.');
      const bytes = new Uint8Array(await readFile(file.filepath));
      const kind = imageKind(bytes)
        ?? refuse(ctx, 415, "IMAGE_UNSUPPORTED_TYPE", 'Only PNG, JPEG, WebP and SVG images are taken.');
      if (kind.extension === 'svg' && isUnsafeSvg(bytes)) {
        refuse(ctx, 400, "IMAGE_UNSAFE_SVG", 'The SVG holds a script, embedded HTML or a reference outside itself.');
      }
      const since = new Date(Date.now() - DAY_MS);
      const limits = [
        { recent: await teams.imageBytesSince(since), most: IMAGE_DAILY_BYTES },
        ...uploader.createdBy === null ? []
          : [{ recent: await teams.imageBytesSince(since, uploader.createdBy), most: uploader.dailyBytes }],
      ];
      if (limits.some(({ recent, most }) => recent + bytes.length > most)) {
        refuse(ctx, 429, "IMAGE_DAILY_LIMIT", 'The upload limit of the last 24 hours is reached.');
      }
      const key = imageKey(uploader.prefix, bytes, kind);
      await images.store.put(key, bytes, kind.contentType);
      await teams.recordImageUpload(key, bytes.length, uploader.createdBy);
      ctx.body = { url: `${IMAGE_PUBLIC_URL}${key}` };
    } finally {
      const uploaded = Object.values(ctx.request.files ?? {}).flat();
      await Promise.all(uploaded.map(f => unlink(f.filepath).catch(() => undefined)));
    }
  });
}
