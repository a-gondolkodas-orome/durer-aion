import { PutObjectCommand, S3Client, S3ServiceException } from '@aws-sdk/client-s3';
import { type ImageKind, imageKey, imageKind, isUnsafeSvg, readImageUploads, s3Store } from './image_upload';

const bytes = (...parts: (string | number[])[]) => new Uint8Array(parts.flatMap(part =>
  typeof part === 'string' ? [...new TextEncoder().encode(part)] : part));

const PNG = bytes([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 'rest of a png');
const FIGURE_SVG = bytes(`<?xml version='1.0' encoding='UTF-8'?>
<svg version='1.1' xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' width='40pt' height='20pt'>
<defs><path id='g0-1' d='M1 1L2 2'/><linearGradient id='fade'/></defs>
<use x='1' y='2' xlink:href='#g0-1'/><rect fill='url(#fade)' width='4' height='4'/>
</svg>`);

describe('imageKind', () => {
  it('tells the four kinds apart by their bytes', () => {
    expect(imageKind(PNG)?.extension).toBe('png');
    expect(imageKind(bytes([0xff, 0xd8, 0xff, 0xe0], 'jfif'))?.extension).toBe('jpg');
    expect(imageKind(bytes('RIFF', [1, 2, 3, 4], 'WEBP', 'VP8 '))?.extension).toBe('webp');
    expect(imageKind(FIGURE_SVG)).toEqual({ extension: 'svg', contentType: 'image/svg+xml; charset=utf-8' });
    expect(imageKind(bytes('\uFEFF<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "x.dtd">\n<svg>'))?.extension).toBe('svg');
  });

  it('refuses anything else, whatever its name would say', () => {
    expect(imageKind(bytes('GIF89a'))).toBeUndefined();
    expect(imageKind(bytes('%PDF-1.7'))).toBeUndefined();
    expect(imageKind(bytes('<html><svg></svg></html>'))).toBeUndefined();
    expect(imageKind(bytes('RIFF', [1, 2, 3, 4], 'WAVE'))).toBeUndefined();
    expect(imageKind(bytes([0xff, 0xfe, 0x00]))).toBeUndefined();
  });
});

describe('isUnsafeSvg', () => {
  const svg = (inside: string, attributes = '') =>
    bytes(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"${attributes}>${inside}</svg>`);

  it('passes a figure of the kind pdftocairo draws: references to its own fragments only', () => {
    expect(isUnsafeSvg(FIGURE_SVG)).toBe(false);
  });

  it('passes the PNG or JPEG pdftocairo embeds for a fading', () => {
    expect(isUnsafeSvg(svg(`<mask id="m"><image xlink:href="data:image/png;base64,iVBORw0K"/></mask>`
      + `<image href='data:image/jpeg;base64,/9j/'/>`))).toBe(false);
  });

  it('passes a quoted or spaced reference to its own fragment', () => {
    expect(isUnsafeSvg(svg(`<rect fill="url('#fade')"/><rect fill='url( "#fade")'/><use href=" #g0"/>`))).toBe(false);
  });

  it('passes what an editor leaves in: a doctype, comments, a style of its own, filters', () => {
    expect(isUnsafeSvg(bytes('\uFEFF<?xml version="1.0" encoding="utf-8"?>\n<!-- Inkscape -->\n'
      + '<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "x.dtd">\n'
      + '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 4"><!-- layer 1 --><style>rect { fill: red }</style>'
      + '<filter id="f"><feGaussianBlur stdDeviation="1"/></filter><text x="1">x &lt; 3</text>'
      + '<rect style="stroke: blue" filter="url(#f)"/></svg>'))).toBe(false);
  });

  it.each([
    // What DOMPurify removes is its own to test; one case shows a removal refuses.
    ['a script', svg('<script>alert(1)</script>')],
    ['an entity', bytes('<!DOCTYPE svg [<!ENTITY a "aaaa">]><svg xmlns="http://www.w3.org/2000/svg">&a;</svg>')],
    // Not a script, but a figure is self-contained: an `<img>` loads nothing from outside.
    ['a link out', svg('<a href="https://example.com"><rect/></a>')],
    ['a fill from elsewhere', svg('<rect fill="url(https://example.com/x#f)"/>')],
    ['a style that loads from elsewhere', svg('<style>rect { fill: url(https://example.com/x#f) }</style><rect/>')],
    ['a style that imports another', svg('<style>@import "https://example.com/x.css";</style><rect/>')],
    ['a root outside the SVG namespace', bytes('<svg><rect/></svg>')],
    ['a file that is not well-formed', svg('<rect>')],
    // Harmless here, but a file in ISO-2022-JP can hide `<script>` from a
    // UTF-8 reading behind the escapes its decoder drops.
    ['an encoding but UTF-8', bytes('<?xml version="1.0" encoding="ISO-2022-JP"?><svg xmlns="http://www.w3.org/2000/svg"><rect/></svg>')],
  ])('refuses %s', (_, file) => {
    expect(isUnsafeSvg(file)).toBe(true);
  });
});

describe('imageKey', () => {
  const png: ImageKind = { extension: 'png', contentType: 'image/png' };

  it('names a file by its content, under the prefix', () => {
    const key = imageKey('dev/', PNG, png);
    expect(key).toMatch(/^dev\/[0-9a-f]{32}\.png$/);
    expect(imageKey('dev/', PNG, png)).toBe(key);
    expect(imageKey('dev/', bytes([0x89, 0x50], 'another png'), png)).not.toBe(key);
  });
});

describe('readImageUploads', () => {
  const key = {
    IMAGE_UPLOAD_ACCESS_KEY_ID: 'example-key-id',
    IMAGE_UPLOAD_SECRET_ACCESS_KEY: 'secret',
  };

  it('is off with no key set, blanks included', () => {
    expect(readImageUploads({})).toBeUndefined();
    expect(readImageUploads({ IMAGE_UPLOAD_ACCESS_KEY_ID: ' ' })).toBeUndefined();
  });

  it('needs only the key, and uploads to dev/ unless told otherwise', () => {
    expect(readImageUploads(key)).toMatchObject({ prefix: 'dev/' });
    expect(readImageUploads({ ...key, IMAGE_UPLOAD_PREFIX: 'problems/' })?.prefix).toBe('problems/');
  });

  it('stops at half a key, naming the missing half', () => {
    expect(() => readImageUploads({ ...key, IMAGE_UPLOAD_SECRET_ACCESS_KEY: undefined }))
      .toThrow(/IMAGE_UPLOAD_SECRET_ACCESS_KEY/);
    expect(() => readImageUploads({ ...key, IMAGE_UPLOAD_ACCESS_KEY_ID: undefined }))
      .toThrow(/IMAGE_UPLOAD_ACCESS_KEY_ID/);
  });

  it('stops at a folder set without the key, rather than quietly taking no uploads', () => {
    expect(() => readImageUploads({ IMAGE_UPLOAD_PREFIX: 'problems/' })).toThrow(/IMAGE_UPLOAD_PREFIX/);
  });

  it('stops at a prefix that would put objects elsewhere', () => {
    expect(() => readImageUploads({ ...key, IMAGE_UPLOAD_PREFIX: 'dev' })).toThrow(/IMAGE_UPLOAD_PREFIX/);
    expect(() => readImageUploads({ ...key, IMAGE_UPLOAD_PREFIX: '/dev/' })).toThrow(/IMAGE_UPLOAD_PREFIX/);
  });
});

describe('s3Store', () => {
  const failure = (httpStatusCode: number) => new S3ServiceException({
    name: 'Error', $fault: 'client', $metadata: { httpStatusCode }, message: `status ${httpStatusCode}`,
  });

  it('writes only a new key, takes one stored before as done, and throws any other failure', async () => {
    const client = new S3Client({ region: 'eu-north-1' });
    const send = vi.spyOn(client, 'send').mockResolvedValue({} as never);
    const put = () => s3Store(client).put('problems/a.png', new Uint8Array([1]), 'image/png');

    await put();
    expect((send.mock.calls[0][0] as PutObjectCommand).input).toMatchObject({ Key: 'problems/a.png', IfNoneMatch: '*' });
    send.mockRejectedValue(failure(412));
    await expect(put()).resolves.toBeUndefined();
    send.mockRejectedValue(failure(403));
    await expect(put()).rejects.toThrow('status 403');
  });
});
