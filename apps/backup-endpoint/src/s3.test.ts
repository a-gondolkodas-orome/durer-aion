import { PutObjectCommand, S3Client, S3ServiceException } from '@aws-sdk/client-s3';
import { s3Store } from './s3.ts';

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
