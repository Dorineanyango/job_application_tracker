import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import {
  aggregateJobs,
  type AggregatedJobItem,
  type SourceKey,
} from "@/services/aggregatorService";
import {
  Loader2,
  Search,
  ExternalLink,
  Plus,
  BookmarkPlus,
  X,
  Bookmark,
  Trash2,
} from "lucide-react";

const SOURCE_LABELS: Record<SourceKey, string> = {
  brightermonday: "BrighterMonday",
  myjobmag: "MyJobMag",
  fuzu: "Fuzu",
  campusbiz: "CampusBiz",
};

export function DiscoverJobsPage() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Record<SourceKey, boolean>>({
    brightermonday: true,
    myjobmag: true,
    fuzu: true,
    campusbiz: true,
  });
  const [savedSearches, setSavedSearches] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<AggregatedJobItem[]>([]);
  const [savedJobs, setSavedJobs] = useState<AggregatedJobItem[]>([]);
  const { toast } = useToast();
  const navigate = useNavigate();

  const sources = (Object.keys(selected) as SourceKey[]).filter(
    (k) => selected[k]
  );

  const onSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!query.trim()) {
      toast({
        title: "Enter a keyword",
        description: "Try a role like 'software engineer'.",
      });
      return;
    }
    if (sources.length === 0) {
      toast({
        title: "Pick at least one source",
        description: "Select a job board to search.",
      });
      return;
    }
    setLoading(true);
    try {
      const items = await aggregateJobs(query.trim(), sources, 10);
      setResults(items);
    } catch (err: any) {
      toast({
        title: "Search failed",
        description: err?.message || "Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const addToApplications = (url: string) => {
    navigate(`/applications/new?job_link=${encodeURIComponent(url)}`);
  };

  const saveCurrentSearch = () => {
    const q = query.trim();
    if (!q) return;
    setSavedSearches((prev) => {
      const next = Array.from(new Set([q, ...prev])).slice(0, 12);
      localStorage.setItem("discover-saved-searches", JSON.stringify(next));
      return next;
    });
  };

  const runSavedSearch = (q: string) => {
    setQuery(q);
    // run after state update
    setTimeout(() => onSearch(), 0);
  };

  const deleteSavedSearch = (q: string) => {
    setSavedSearches((prev) => {
      const next = prev.filter((s) => s !== q);
      localStorage.setItem("discover-saved-searches", JSON.stringify(next));
      return next;
    });
  };

  // Persist selected sources
  useEffect(() => {
    const savedSel = localStorage.getItem("discover-selected-sources");
    if (savedSel) {
      try {
        const parsed = JSON.parse(savedSel);
        setSelected((prev) => ({ ...prev, ...parsed }));
      } catch {}
    }
    const savedQs = localStorage.getItem("discover-saved-searches");
    if (savedQs) {
      try {
        const parsed = JSON.parse(savedQs);
        if (Array.isArray(parsed)) setSavedSearches(parsed);
      } catch {}
    }
    const savedJs = localStorage.getItem("discover-saved-jobs");
    if (savedJs) {
      try {
        const parsed = JSON.parse(savedJs);
        if (Array.isArray(parsed)) setSavedJobs(parsed);
      } catch {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("discover-selected-sources", JSON.stringify(selected));
  }, [selected]);

  const saveJob = (job: AggregatedJobItem) => {
    setSavedJobs((prev) => {
      const exists = prev.some((j) => j.url === job.url);
      let next = exists ? prev : [job, ...prev];
      localStorage.setItem("discover-saved-jobs", JSON.stringify(next));
      toast({
        title: exists ? "Already saved" : "Saved",
        description: exists
          ? "This job is already bookmarked."
          : "Job saved to your list.",
      });
      return next;
    });
  };

  const removeSavedJob = (url: string) => {
    setSavedJobs((prev) => {
      const next = prev.filter((j) => j.url !== url);
      localStorage.setItem("discover-saved-jobs", JSON.stringify(next));
      return next;
    });
  };

  const applySavedJob = (url: string) => {
    navigate(`/applications/new?job_link=${encodeURIComponent(url)}`);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="space-y-2">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
          Discover Jobs
        </h1>
        <p className="text-muted-foreground text-lg">
          Search popular Kenyan job boards and import postings.
        </p>
      </div>

      <Card className="border-none shadow-lg">
        <CardHeader>
          <CardTitle className="text-xl">Search</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSearch} className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g., software engineer, product manager"
                disabled={loading}
              />
              <Button
                type="submit"
                disabled={loading}
                className="gradient-primary border-none shadow-md hover:shadow-lg transition-all"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
                <span className="ml-2 font-semibold">Search</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={saveCurrentSearch}
                disabled={loading}
                className="hover:bg-accent/10 transition-all"
              >
                <BookmarkPlus className="h-4 w-4" />
                <span className="ml-2">Save</span>
              </Button>
            </div>
            <div className="flex flex-wrap gap-3">
              {(Object.keys(selected) as SourceKey[]).map((k) => (
                <label key={k} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="accent-primary"
                    checked={selected[k]}
                    disabled={loading}
                    onChange={(e) =>
                      setSelected((prev) => ({
                        ...prev,
                        [k]: e.target.checked,
                      }))
                    }
                  />
                  {SOURCE_LABELS[k]}
                </label>
              ))}
            </div>
            {savedSearches.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {savedSearches.map((q) => (
                  <Badge key={q} variant="secondary" className="gap-2">
                    <button
                      type="button"
                      onClick={() => runSavedSearch(q)}
                      className="hover:underline"
                    >
                      {q}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSavedSearch(q)}
                      title="Remove"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {results.length > 0 && (
          <p className="text-sm text-muted-foreground">
            Found {results.length} results
          </p>
        )}
        {results.map((item, idx) => {
          const isSearchPage = /\?(q|search|s)=/i.test(item.url);
          return (
            <Card
              key={`${item.url}-${idx}`}
              className="card-hover border-none shadow-md"
            >
              <CardContent className="py-5 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium leading-tight">{item.title}</h3>
                    <Badge variant="secondary">
                      {SOURCE_LABELS[item.source]}
                    </Badge>
                  </div>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-primary inline-flex items-center gap-1"
                  >
                    {item.url}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  {isSearchPage && (
                    <p className="text-xs text-muted-foreground">
                      Open this source’s search results to find individual
                      postings.
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" asChild>
                    <a href={item.url} target="_blank" rel="noreferrer">
                      <ExternalLink className="h-4 w-4" />
                      <span className="ml-2">Open</span>
                    </a>
                  </Button>
                  <Button
                    onClick={() => addToApplications(item.url)}
                    disabled={isSearchPage}
                  >
                    <Plus className="h-4 w-4" />
                    <span className="ml-2">Add</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => saveJob(item)}
                    title="Save for later"
                  >
                    <Bookmark className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {!loading && results.length === 0 && (
          <p className="text-sm text-muted-foreground">
            Use the search above to find jobs.
          </p>
        )}
      </div>

      {savedJobs.length > 0 && (
        <>
          <hr className="my-4" />
          <div className="mt-8">
            <h2 className="text-3xl font-bold mb-6">
              Saved Jobs ({savedJobs.length})
            </h2>
            <div className="space-y-4">
              {savedJobs.map((item, idx) => {
                const isSearchPage = /\?(q|search|s)=/i.test(item.url);
                return (
                  <Card
                    key={`saved-${item.url}-${idx}`}
                    className="card-hover border-none shadow-md bg-gradient-to-br from-card to-muted/20"
                  >
                    <CardContent className="py-5 flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium leading-tight">
                            {item.title}
                          </h3>
                          <Badge variant="secondary">
                            {SOURCE_LABELS[item.source]}
                          </Badge>
                        </div>
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-primary inline-flex items-center gap-1"
                        >
                          {item.url}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" asChild>
                          <a href={item.url} target="_blank" rel="noreferrer">
                            <ExternalLink className="h-4 w-4" />
                            <span className="ml-2">Open</span>
                          </a>
                        </Button>
                        {!isSearchPage && (
                          <Button onClick={() => applySavedJob(item.url)}>
                            <Plus className="h-4 w-4" />
                            <span className="ml-2">Apply</span>
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeSavedJob(item.url)}
                          title="Remove from saved"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
