import { GetObjectCommand, PutObjectCommand, S3Client, S3ServiceException } from '@aws-sdk/client-s3';
import { s3Reader, s3Store } from './s3.ts';

const failure = (httpStatusCode: number) => new S3ServiceException({
  name: 'PreconditionFailed', $fault: 'client', $metadata: { httpStatusCode },
});

describe('s3Store', () => {
  it('writes only where no object is, and says when one is', async () => {
    const client = new S3Client({ region: 'eu-central-1' });
    const send = vi.spyOn(client, 'send')
      .mockResolvedValueOnce({} as never)
      .mockRejectedValueOnce(failure(412))
      .mockRejectedValueOnce(failure(409))
      .mockRejectedValueOnce(failure(503));
    const store = s3Store(client, 'bucket');
    expect(await store.putNew('k', 'body', { 'received-at': 't' })).toBe('written');
    const [command] = send.mock.calls[0] as unknown as [PutObjectCommand];
    expect(command.input).toMatchObject({ Bucket: 'bucket', Key: 'k', Body: 'body', IfNoneMatch: '*', Metadata: { 'received-at': 't' } });
    expect(await store.putNew('k', 'body', {})).toBe('exists');
    // 409: the write in flight may still fail, so the file is not known to be stored.
    await expect(store.putNew('k', 'body', {})).rejects.toThrow();
    await expect(store.putNew('k', 'body', {})).rejects.toThrow();
  });
});

describe('s3Reader', () => {
  it('reads the object with its ETag, and says when it has not changed since', async () => {
    const client = new S3Client({ region: 'eu-central-1' });
    const send = vi.spyOn(client, 'send')
      .mockResolvedValueOnce({ Body: { transformToString: () => Promise.resolve('{}') }, ETag: '"e1"' } as never)
      .mockRejectedValueOnce(failure(304))
      .mockRejectedValueOnce(failure(403));
    const read = s3Reader(client, 'bucket', 'config/teams.json');
    expect(await read(undefined)).toEqual({ text: '{}', etag: '"e1"' });
    expect(await read('"e1"')).toBe('not-modified');
    const [command] = send.mock.calls[1] as unknown as [GetObjectCommand];
    expect(command.input).toEqual({ Bucket: 'bucket', Key: 'config/teams.json', IfNoneMatch: '"e1"' });
    await expect(read('"e1"')).rejects.toThrow();
  });
});
