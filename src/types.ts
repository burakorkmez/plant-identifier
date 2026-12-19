import { z } from 'zod';

export const confidence = z.enum(['likely', 'possible', 'unsure']);
export type Confidence = z.infer<typeof confidence>;
export const scientificName = z
  .string()
  .max(90)
  .regex(/^[A-Z][a-z]+(?: [a-z]+(?:-[a-z]+)*)?$/);
const listing = z.object({
  scope: z.enum(['species', 'genus']),
  url: z.string().regex(/^https:\/\/plants\.ces\.ncsu\.edu\/plants\/[a-z-]+\/$/),
  checked: z.iso.datetime(),
  groups: z
    .array(z.enum(['people', 'dogs', 'cats']))
    .min(1)
    .max(3),
});

export const identification = z.object({
  identifiedAt: z.iso.datetime(),
  matches: z
    .array(
      z.object({
        common: z.string().trim().min(1).max(80),
        scientific: scientificName,
        gbifId: z.number().int().positive().nullable(),
        confidence,
        listing: listing.nullable(),
      }),
    )
    .min(1)
    .max(3),
});

export type Identification = z.infer<typeof identification>;
export type Match = Identification['matches'][number];
export type Photo = { file: string } | { uri: string };

export type Scan = {
  id: string;
  createdAt: number;
  identifiedAt?: string;
  photos: Photo[];
  matches: Match[];
  unsaved?: boolean;
};

export const errorCodes = [
  'bad_request',
  'too_large',
  'no_plant',
  'unclear',
  'mixed_plants',
  'limit_reached',
  'service_unavailable',
  'offline',
  'configuration',
  'quota',
  'busy',
] as const;
export type Failure = (typeof errorCodes)[number];
