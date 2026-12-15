// The little of jsdom the SVG check uses (image_upload.ts). Not @types/jsdom:
// it brings in the DOM `lib`, which this compile leaves out, so that a
// `document` in the game package's rules or bots fails here (tsconfig.json).
declare module 'jsdom' {
  interface SvgElement {
    readonly namespaceURI: string | null;
    readonly localName: string;
  }
  interface DomWindow {
    DOMParser: new () => {
      parseFromString(text: string, type: 'image/svg+xml'): { readonly documentElement: SvgElement | null };
    };
  }
  export class JSDOM {
    constructor(html?: string);
    readonly window: import('dompurify').WindowLike & DomWindow;
  }
}
