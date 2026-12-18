import { GetObjectCommand, PutObjectCommand, S3ServiceException, type S3Client } from '@aws-sdk/client-s3';
import type { ObjectStore } from './upload.ts';

export async function readObject(client: S3Client, bucket: string, key: string): Promise<string> {
  const { Body } = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
  if (Body === undefined) throw new Error(`s3://${bucket}/${key} has no body.`);
  return Body.transformToString('utf-8');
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
        // 412 when the key is taken; 409 when another write to it is in flight.
        const status = error instanceof S3ServiceException ? error.$metadata.httpStatusCode : undefined;
        if (status === 412 || status === 409) return 'exists';
        throw error;
      }
    },
  };
}
