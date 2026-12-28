import { GetObjectCommand, PutObjectCommand, S3ServiceException, type S3Client } from '@aws-sdk/client-s3';
import type { FetchTeams } from './teams_cache.ts';
import type { ObjectStore } from './upload.ts';

const statusOf = (error: unknown) => error instanceof S3ServiceException ? error.$metadata.httpStatusCode : undefined;

/** One object, read again only if it changed: given the ETag it was last read
 * with, S3 answers 304, which the SDK throws, when it still has that ETag. */
export function s3Reader(client: S3Client, bucket: string, key: string): FetchTeams {
  return async (etag) => {
    try {
      const { Body, ETag } = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key, IfNoneMatch: etag }));
      if (Body === undefined) throw new Error(`s3://${bucket}/${key} has no body.`);
      return { text: await Body.transformToString('utf-8'), etag: ETag };
    } catch (error) {
      if (etag !== undefined && statusOf(error) === 304) return 'not-modified';
      throw error;
    }
  };
}

export function s3Store(client: S3Client, bucket: string): ObjectStore {
  return {
    async putNew(key, body, metadata) {
      try {
        await client.send(new PutObjectCommand({
          Bucket: bucket, Key: key, Body: body, Metadata: metadata,
          ContentType: 'text/plain; charset=utf-8',
          // A conditional write: S3 refuses it if the key is taken, so no upload replaces another.
          IfNoneMatch: '*',
        }));
        return 'written';
      } catch (error) {
        // 412 when the key is taken. A 409, another write to it in flight, is thrown like
        // any failure: that write may yet fail, so nothing says the file is stored.
        if (statusOf(error) === 412) return 'exists';
        throw error;
      }
    },
  };
}
