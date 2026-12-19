import { DomUtils, parseDocument } from 'htmlparser2';
import type { Match } from '../types';
import { scientificName } from '../types';

const flags = {
  people: 'Poisonous to Humans',
  dogs: 'Problem for Dogs',
  cats: 'Problem for Cats',
};

export function readFlags(html: string, name: string) {
  const doc = parseDocument(html);
  const heading = DomUtils.getElementsByTagName('h1', doc, true, 1)[0];
  if (!heading) return [];
  const title = DomUtils.textContent(
    heading.children.filter((child) => child.type !== 'tag' || child.name !== 'small'),
  )
    .trim()
    .replace(/\s+/g, ' ');
  if (title !== name) return [];
  const attributes = DomUtils.getElementsByTagName('span', doc)
    .filter(
      (tag) =>
        tag.attribs.class === 'detail_display_attribute' &&
        tag.parent?.type === 'tag' &&
        tag.parent.name === 'dd',
    )
    .map((tag) => DomUtils.textContent(tag).trim());
  return (Object.keys(flags) as (keyof typeof flags)[]).filter((group) =>
    attributes.includes(flags[group]),
  );
}

async function lookupListing(scientific: string, signal: AbortSignal): Promise<Match['listing']> {
  // Only explicit flags on a page for this exact taxon qualify. Never infer from a related species.
  for (const name of new Set([scientific, scientific.split(' ')[0]])) {
    const url = 'https://plants.ces.ncsu.edu/plants/' + name.toLowerCase().replace(' ', '-') + '/';
    const response = await fetch(url, { signal, redirect: 'manual' });
    if (!response.ok) {
      await response.body?.cancel();
      if (response.status === 404) continue;
      return null;
    }
    const groups = readFlags(await response.text(), name);
    if (groups.length) {
      return {
        groups,
        scope: name.includes(' ') ? 'species' : 'genus',
        url,
        checked: new Date().toISOString(),
      };
    }
  }
  return null;
}

async function lookupId(scientific: string, signal: AbortSignal): Promise<number | null> {
  const query = new URLSearchParams({ name: scientific, strict: 'true', kingdom: 'Plantae' });
  const response = await fetch('https://api.gbif.org/v1/species/match?' + query, { signal });
  if (!response.ok) return null;
  const data = await response.json();
  return data.matchType === 'EXACT' &&
    data.canonicalName === scientific &&
    data.kingdom === 'Plantae' &&
    Number.isSafeInteger(data.usageKey) &&
    data.usageKey > 0
    ? data.usageKey
    : null;
}

export async function sources(scientific: string, requestSignal: AbortSignal) {
  scientificName.parse(scientific);
  const signal = AbortSignal.any([requestSignal, AbortSignal.timeout(3000)]);
  const [gbifId, listing] = await Promise.all([
    lookupId(scientific, signal).catch(() => null),
    lookupListing(scientific, signal).catch(() => null),
  ]);
  return { gbifId, listing };
}
