import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

type SourceKey = "brightermonday" | "myjobmag" | "fuzu" | "campusbiz";

interface AggregateRequest {
  query: string;
  sources?: SourceKey[];
  limitPerSource?: number;
}

interface JobItem {
  source: SourceKey;
  title: string;
  url: string;
  company?: string;
  location?: string;
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = (await req.json()) as AggregateRequest;
    const query = (body.query || "").trim();
    const sources: SourceKey[] =
      body.sources && body.sources.length
        ? body.sources
        : ["brightermonday", "myjobmag", "fuzu", "campusbiz"];
    const limitPerSource = body.limitPerSource ?? 10;

    if (!query) {
      return new Response(JSON.stringify({ error: "Missing query" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const tasks = sources.map((s) => fetchSource(s, query, limitPerSource));
    const results = await Promise.all(tasks);
    const flat = results.flat();

    // Deduplicate by URL
    const seen = new Set<string>();
    const deduped: JobItem[] = [];
    for (const item of flat) {
      if (!seen.has(item.url)) {
        seen.add(item.url);
        deduped.push(item);
      }
    }

    return new Response(JSON.stringify({ items: deduped }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    console.error("aggregate-jobs error:", err);
    return new Response(
      JSON.stringify({ error: err?.message || "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});

async function fetchSource(
  source: SourceKey,
  query: string,
  limit: number
): Promise<JobItem[]> {
  try {
    switch (source) {
      case "brightermonday":
        return await fetchBrighterMonday(query, limit);
      case "myjobmag":
        return await fetchMyJobMag(query, limit);
      case "fuzu":
        return await fetchFuzu(query, limit);
      case "campusbiz":
        return await fetchCampusBiz(query, limit);
      default:
        return [];
    }
  } catch (e) {
    console.warn(`Failed fetching ${source}:`, e);
    return [];
  }
}

function extractLinks(html: string): Array<{ href: string; text: string }> {
  const results: Array<{ href: string; text: string }> = [];
  const regex = /<a\s+[^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gis;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    const href = match[1];
    const inner = match[2]
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (href && inner && inner.length >= 5) {
      results.push({ href, text: inner });
    }
  }
  return results;
}

function toAbsolute(base: string, href: string): string {
  try {
    return new URL(href, base).toString();
  } catch {
    return href;
  }
}

async function fetchBrighterMonday(
  query: string,
  limit: number
): Promise<JobItem[]> {
  const base = "https://www.brightermonday.co.ke";
  const url = `${base}/jobs?q=${encodeURIComponent(query)}`;
  const res = await fetch(url, { headers: { "user-agent": "Mozilla/5.0" } });
  const html = await res.text();
  const links = extractLinks(html)
    .map((l) => ({ ...l, href: toAbsolute(base, l.href) }))
    .filter(
      (l) => l.href.includes("brightermonday.co.ke") && /\/jobs\//.test(l.href)
    );

  const seen = new Set<string>();
  const items: JobItem[] = [];
  for (const l of links) {
    if (seen.has(l.href)) continue;
    seen.add(l.href);
    items.push({ source: "brightermonday", title: l.text, url: l.href });
    if (items.length >= limit) break;
  }
  return items;
}

async function fetchMyJobMag(query: string, limit: number): Promise<JobItem[]> {
  const base = "https://www.myjobmag.co.ke";
  const url = `${base}/search/jobs?q=${encodeURIComponent(query)}`;
  const res = await fetch(url, { headers: { "user-agent": "Mozilla/5.0" } });
  const html = await res.text();
  const links = extractLinks(html)
    .map((l) => ({ ...l, href: toAbsolute(base, l.href) }))
    .filter((l) => l.href.includes("myjobmag.co.ke") && /\/job\//.test(l.href));

  const seen = new Set<string>();
  const items: JobItem[] = [];
  for (const l of links) {
    if (seen.has(l.href)) continue;
    seen.add(l.href);
    items.push({ source: "myjobmag", title: l.text, url: l.href });
    if (items.length >= limit) break;
  }
  return items;
}

async function fetchFuzu(query: string, limit: number): Promise<JobItem[]> {
  const base = "https://www.fuzu.com";
  const url = `${base}/kenya/jobs?search=${encodeURIComponent(query)}`;
  const res = await fetch(url, { headers: { "user-agent": "Mozilla/5.0" } });
  const html = await res.text();
  const links = extractLinks(html)
    .map((l) => ({ ...l, href: toAbsolute(base, l.href) }))
    .filter((l) => l.href.includes("fuzu.com") && /\/job\//.test(l.href));

  const seen = new Set<string>();
  const items: JobItem[] = [];
  for (const l of links) {
    if (seen.has(l.href)) continue;
    seen.add(l.href);
    items.push({ source: "fuzu", title: l.text, url: l.href });
    if (items.length >= limit) break;
  }
  return items;
}

async function fetchCampusBiz(
  query: string,
  limit: number
): Promise<JobItem[]> {
  const base = "https://campusbiz.co.ke";
  const url = `${base}/jobs/?s=${encodeURIComponent(query)}`;
  const res = await fetch(url, { headers: { "user-agent": "Mozilla/5.0" } });
  const html = await res.text();
  const links = extractLinks(html)
    .map((l) => ({ ...l, href: toAbsolute(base, l.href) }))
    .filter(
      (l) => l.href.includes("campusbiz.co.ke") && /\/job\//.test(l.href)
    );

  const seen = new Set<string>();
  const items: JobItem[] = [];
  for (const l of links) {
    if (seen.has(l.href)) continue;
    seen.add(l.href);
    items.push({ source: "campusbiz", title: l.text, url: l.href });
    if (items.length >= limit) break;
  }
  return items;
}
