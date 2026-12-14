import { IMAGE_MAX_BYTES, imageKey, imageKind, isUnsafeSvg, readImageUploadConfig } from './image_upload';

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
    expect(imageKind(FIGURE_SVG)).toEqual({ extension: 'svg', contentType: 'image/svg+xml' });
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
  it('passes a figure of the kind pdftocairo draws: references to its own fragments only', () => {
    expect(isUnsafeSvg(FIGURE_SVG)).toBe(false);
  });

  it('passes the PNG or JPEG pdftocairo embeds for a fading', () => {
    expect(isUnsafeSvg(bytes(`<svg><mask id="m"><image xlink:href="data:image/png;base64,iVBORw0K"/></mask>`
      + `<image href='data:image/jpeg;base64,/9j/'/></svg>`))).toBe(false);
  });

  it('passes a quoted or spaced reference to its own fragment', () => {
    expect(isUnsafeSvg(bytes(`<svg><rect fill="url('#fade')"/><rect fill='url("#fade")'/><use href=" #g0"/></svg>`))).toBe(false);
  });

  it.each([
    ['a script', '<svg><script>alert(1)</script></svg>'],
    ['an event handler', '<svg onload="alert(1)"></svg>'],
    ['embedded HTML', '<svg><foreignObject><p>hi</p></foreignObject></svg>'],
    ['an entity', '<!DOCTYPE svg [<!ENTITY a "aaaa">]><svg>&a;</svg>'],
    ['a link out', '<svg><a href="https://example.com"><rect/></a></svg>'],
    ['an image from elsewhere', "<svg><image xlink:href='https://example.com/a.png'/></svg>"],
    ['an embedded SVG', '<svg><image href="data:image/svg+xml;base64,AAAA"/></svg>'],
    ['an embedded page', '<svg><a href="data:text/html,<script>alert(1)</script>"><rect/></a></svg>'],
    ['an animation that sets a link', '<svg><a><set attributeName="href" to="javascript:alert(1)"/><rect/></a></svg>'],
    ['an animated link', '<svg><a><animate attributeName="href" values="javascript:alert(1)"/><rect/></a></svg>'],
    ['a style from elsewhere', '<svg><rect style="fill:url(https://example.com/x)"/></svg>'],
    ['a CSS escape around url(', '<svg><rect style="fill:\\75 rl(https://example.com/x)"/></svg>'],
    ['an image set', `<svg><style>rect{fill:image-set("https://example.com/x.png" 1x)}</style></svg>`],
    ['an imported stylesheet', '<svg><style>@import "https://example.com/a.css";</style></svg>'],
    ['a prefixed script', '<svg xmlns:s="http://www.w3.org/2000/svg"><s:script>alert(1)</s:script></svg>'],
    ['HTML by its namespace', '<svg><g xmlns="http://www.w3.org/1999/xhtml"><iframe srcdoc="&lt;script&gt;"/></g></svg>'],
    ['HTML by a prefix', `<svg xmlns:h='http://www.w3.org/1999/xhtml'><rect/></svg>`],
    ['a character reference that spells url(', '<svg><rect style="fill:u&#x72;l(https://example.com/x)"/></svg>'],
    ['a character reference that spells @import', '<svg><style>@imp&#111;rt "https://example.com/a.css";</style></svg>'],
  ])('refuses %s', (_, svg) => {
    expect(isUnsafeSvg(bytes(svg))).toBe(true);
  });
});

describe('imageKey', () => {
  it('names a file by its content, under the prefix', () => {
    const key = imageKey('dev/', PNG, { extension: 'png', contentType: 'image/png' });
    expect(key).toMatch(/^dev\/[0-9a-f]{32}\.png$/);
    expect(imageKey('dev/', PNG, { extension: 'png', contentType: 'image/png' })).toBe(key);
    expect(imageKey('dev/', bytes([0x89, 0x50], 'another png'), { extension: 'png', contentType: 'image/png' })).not.toBe(key);
  });
});

describe('readImageUploadConfig', () => {
  const full = {
    IMAGE_UPLOAD_BUCKET: 'durerimages',
    IMAGE_UPLOAD_REGION: 'eu-north-1',
    IMAGE_UPLOAD_PREFIX: 'dev/',
    IMAGE_UPLOAD_PUBLIC_URL: 'https://d8mrh3m0zig2l.cloudfront.net/',
    IMAGE_UPLOAD_ACCESS_KEY_ID: 'example-key-id',
    IMAGE_UPLOAD_SECRET_ACCESS_KEY: 'secret',
  };

  it('is off with none set, blanks included', () => {
    expect(readImageUploadConfig({})).toBeUndefined();
    expect(readImageUploadConfig({ IMAGE_UPLOAD_BUCKET: ' ' })).toBeUndefined();
  });

  it('reads them all', () => {
    expect(readImageUploadConfig(full)).toEqual({
      bucket: 'durerimages', region: 'eu-north-1', prefix: 'dev/', publicUrl: 'https://d8mrh3m0zig2l.cloudfront.net/',
      accessKeyId: 'example-key-id', secretAccessKey: 'secret', teacherPrefix: 'dev/teacher/',
    });
  });

  it('stops at some set and some not, naming the missing ones', () => {
    expect(() => readImageUploadConfig({ ...full, IMAGE_UPLOAD_SECRET_ACCESS_KEY: undefined }))
      .toThrow(/IMAGE_UPLOAD_SECRET_ACCESS_KEY/);
  });

  it('stops at a prefix or a URL that would put objects elsewhere', () => {
    expect(() => readImageUploadConfig({ ...full, IMAGE_UPLOAD_PREFIX: 'dev' })).toThrow(/IMAGE_UPLOAD_PREFIX/);
    expect(() => readImageUploadConfig({ ...full, IMAGE_UPLOAD_PREFIX: '/dev/' })).toThrow(/IMAGE_UPLOAD_PREFIX/);
    expect(() => readImageUploadConfig({ ...full, IMAGE_UPLOAD_PUBLIC_URL: 'https://x.example' })).toThrow(/PUBLIC_URL/);
    expect(() => readImageUploadConfig({ ...full, IMAGE_UPLOAD_PUBLIC_URL: 'http://x.example/' })).toThrow(/PUBLIC_URL/);
  });
});

describe('IMAGE_UPLOAD_TEACHER_PREFIX', () => {
  const full = {
    IMAGE_UPLOAD_BUCKET: 'durerimages',
    IMAGE_UPLOAD_REGION: 'eu-north-1',
    IMAGE_UPLOAD_PREFIX: 'dev/',
    IMAGE_UPLOAD_PUBLIC_URL: 'https://d8mrh3m0zig2l.cloudfront.net/',
    IMAGE_UPLOAD_ACCESS_KEY_ID: 'example-key-id',
    IMAGE_UPLOAD_SECRET_ACCESS_KEY: 'secret',
  };

  it('is teacher/ beside admin/, and within any other prefix, unset', () => {
    expect(readImageUploadConfig({ ...full, IMAGE_UPLOAD_PREFIX: 'admin/' })?.teacherPrefix).toBe('teacher/');
    expect(readImageUploadConfig(full)?.teacherPrefix).toBe('dev/teacher/');
    expect(readImageUploadConfig({ ...full, IMAGE_UPLOAD_PREFIX: 'test/' })?.teacherPrefix).toBe('test/teacher/');
  });

  it('is read as one or two folders when set', () => {
    expect(readImageUploadConfig({ ...full, IMAGE_UPLOAD_TEACHER_PREFIX: 'teacher/' })?.teacherPrefix).toBe('teacher/');
    expect(readImageUploadConfig({ ...full, IMAGE_UPLOAD_TEACHER_PREFIX: 'dev/teacher/' })?.teacherPrefix).toBe('dev/teacher/');
  });

  it('stops at a prefix a LIKE would read as a wildcard, or that would put objects elsewhere', () => {
    for (const prefix of ['teacher', '/teacher/', 'a/b/c/', 'teach_er/', 'teach%/', 'Teacher/', '../teacher/']) {
      expect(() => readImageUploadConfig({ ...full, IMAGE_UPLOAD_TEACHER_PREFIX: prefix }), prefix)
        .toThrow(/IMAGE_UPLOAD_TEACHER_PREFIX/);
    }
  });

  it('stops when set without the rest, rather than quietly taking no uploads', () => {
    expect(() => readImageUploadConfig({ IMAGE_UPLOAD_TEACHER_PREFIX: 'teacher/' })).toThrow(/IMAGE_UPLOAD_TEACHER_PREFIX/);
  });
});

it('keeps an image under the 1 MB request body nginx takes by default', () => {
  expect(IMAGE_MAX_BYTES).toBeLessThan(1024 * 1024 - 16 * 1024);
});
