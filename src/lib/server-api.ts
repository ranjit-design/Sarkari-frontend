/**
 * Server-only data fetching for SEO-rendered pages. Results are cached with
 * `"use cache"` so pages stay fast on 4G and Django isn't hit on every request.
 * Every helper fails soft (returns null/[]) so a backend outage never breaks the build.
 */
import { cacheLife, cacheTag } from "next/cache";
import type { GovOffice, Paginated, ProcedureDetail, ProcedureSummary } from "@/types/api";

const SERVER_API =
  process.env.API_BASE_URL_INTERNAL ??
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  "http://localhost:8000/api";

async function getJSON<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${SERVER_API}${path}`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

async function getAllPages<T>(path: string): Promise<T[] | null> {
  const sep = path.includes("?") ? "&" : "?";
  const first = await getJSON<Paginated<T>>(`${path}${sep}page=1`);
  if (!first) return null;
  const results: T[] = [...first.results];
  if (!first.next || first.results.length === 0) return results;

  const totalPages = Math.min(Math.ceil(first.count / first.results.length), 10);
  if (totalPages <= 1) return results;

  const rest = await Promise.all(
    Array.from({ length: totalPages - 1 }, (_, i) =>
      getJSON<Paginated<T>>(`${path}${sep}page=${i + 2}`),
    ),
  );
  for (const pageData of rest) {
    if (pageData?.results) results.push(...pageData.results);
  }
  return results;
}

export async function getProcedures(): Promise<ProcedureSummary[] | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("procedures");
  return getAllPages<ProcedureSummary>("/procedures/");
}

export async function getProcedure(slug: string): Promise<ProcedureDetail | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("procedures", `procedure:${slug}`);
  return getJSON<ProcedureDetail>(`/procedures/${encodeURIComponent(slug)}/`);
}

export async function getOffices(): Promise<GovOffice[] | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("offices");
  return getAllPages<GovOffice>("/offices/");
}
