/**
 * Sample-data convention (see prisma/seed-sample.ts): every fictional record
 * has an id starting with "sample". The UI must label such records "örnek".
 */
export const SAMPLE_ID_PREFIX = "sample";

export function isSampleId(id: string | null | undefined): boolean {
  return !!id && id.startsWith(SAMPLE_ID_PREFIX);
}
