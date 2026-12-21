import type { Project } from '@portfolio/content';

export type RichText = Project['bio'];

export type RichTextNode = {
  type: string;
  children?: RichTextNode[];
  text?: string;
  format?: number;
  tag?: string;
  listType?: string;
  start?: number;
  fields?: { url?: string; newTab?: boolean };
};

export function plainText(value: RichText) {
  const text = (node: RichTextNode): string => node.text ?? node.children?.map(text).join('') ?? '';
  return value?.root.children.map(text).join(' ') ?? '';
}

export function safeHref(url?: string) {
  if (!url?.trim()) return null;

  try {
    const { protocol } = new URL(url, 'https://portfolio.invalid');
    return ['https:', 'http:', 'mailto:', 'tel:'].includes(protocol) ? url : null;
  } catch {
    return null;
  }
}
