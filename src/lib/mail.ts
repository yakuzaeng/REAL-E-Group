import { site, type ContactCategory } from '@/config/site';

/** mailto: リンクを生成します（RFC 6068 に従い改行は CRLF でエンコード） */
export function buildMailto(subject?: string, body?: string, email: string = site.contact.email): string {
  const params: string[] = [];
  if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
  if (body) params.push(`body=${encodeURIComponent(body.replace(/\r?\n/g, '\r\n'))}`);
  return `mailto:${email}${params.length > 0 ? `?${params.join('&')}` : ''}`;
}

export function getContactCategory(id: ContactCategory['id']): ContactCategory {
  const category = site.contact.categories.find((c) => c.id === id);
  if (!category) throw new Error(`Unknown contact category: ${id}`);
  return category;
}

export function mailtoForCategory(id: ContactCategory['id']): string {
  const category = getContactCategory(id);
  return buildMailto(category.subject, category.bodyTemplate);
}
