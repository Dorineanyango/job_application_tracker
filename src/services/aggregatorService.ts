import { supabase } from "@/lib/supabase";

export type SourceKey = "brightermonday" | "myjobmag" | "fuzu" | "campusbiz";

export interface AggregatedJobItem {
  source: SourceKey;
  title: string;
  url: string;
  company?: string;
  location?: string;
}

export async function aggregateJobs(
  query: string,
  sources: SourceKey[],
  limitPerSource: number = 10
): Promise<AggregatedJobItem[]> {
  try {
    const { data, error } = await supabase.functions.invoke("aggregate-jobs", {
      body: { query, sources, limitPerSource },
    });
    if (error) throw error;
    return (data?.items as AggregatedJobItem[]) || [];
  } catch (err) {
    console.warn(
      "aggregate-jobs unavailable; using fallback search links.",
      err
    );
    // Fallback: return source search pages so user can browse manually.
    const items: AggregatedJobItem[] = [];
    const q = encodeURIComponent(query);
    if (sources.includes("brightermonday")) {
      items.push({
        source: "brightermonday",
        title: `BrighterMonday results for "${query}"`,
        url: `https://www.brightermonday.co.ke/jobs?q=${q}`,
        company: "Search results",
        location: "Kenya",
      });
    }
    if (sources.includes("myjobmag")) {
      items.push({
        source: "myjobmag",
        title: `MyJobMag results for "${query}"`,
        url: `https://www.myjobmag.co.ke/search/jobs?q=${q}`,
        company: "Search results",
        location: "Kenya",
      });
    }
    if (sources.includes("fuzu")) {
      items.push({
        source: "fuzu",
        title: `Fuzu results for "${query}"`,
        url: `https://www.fuzu.com/kenya/jobs?search=${q}`,
        company: "Search results",
        location: "Kenya",
      });
    }
    if (sources.includes("campusbiz")) {
      items.push({
        source: "campusbiz",
        title: `CampusBiz results for "${query}"`,
        url: `https://campusbiz.co.ke/jobs/?s=${q}`,
        company: "Search results",
        location: "Kenya",
      });
    }
    return items;
  }
}
