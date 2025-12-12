import type { JobMetadata } from "@/types";

/**
 * Job Metadata Service
 * Fetches job information from URLs using LinkPreview API
 */

const LINKPREVIEW_API_KEY = import.meta.env.VITE_LINKPREVIEW_API_KEY;
const LINKPREVIEW_API_URL = "https://api.linkpreview.net";

/**
 * Fetch job metadata from a URL
 * Extracts basic info from job URLs or uses LinkPreview API if available
 */
export async function fetchJobMetadata(url: string): Promise<JobMetadata> {
  try {
    // Validate URL
    const urlObj = new URL(url);
    const hostname = urlObj.hostname.toLowerCase();

    // Try to extract info from known job platforms first
    const platformInfo = await extractFromPlatform(url, hostname);

    // If API key is configured, enhance with LinkPreview API
    if (LINKPREVIEW_API_KEY) {
      try {
        const response = await fetch(LINKPREVIEW_API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            key: LINKPREVIEW_API_KEY,
            q: url,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          return {
            title: data.title || platformInfo.title,
            description: data.description || platformInfo.description,
            image: data.image || platformInfo.image,
            url: data.url || url,
          };
        }
      } catch (apiError) {
        console.warn(
          "LinkPreview API failed, using platform extraction:",
          apiError
        );
      }
    }

    // Return platform-extracted info or basic info
    return platformInfo.title || platformInfo.description
      ? platformInfo
      : { url };
  } catch (error) {
    console.error("Error fetching job metadata:", error);
    return { url };
  }
}

/**
 * Extract info from known job platforms by fetching the page
 */
async function extractFromPlatform(
  url: string,
  hostname: string
): Promise<JobMetadata> {
  const result: JobMetadata = { url };

  try {
    // Try to fetch the page to extract metadata
    const response = await fetch(url, {
      mode: "no-cors",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });

    // Since we can't read no-cors response, provide platform-specific hints
    if (hostname.includes("linkedin.com")) {
      result.title = "LinkedIn - Please enter company and job title manually";
      result.description =
        "Due to CORS restrictions, cannot auto-extract from LinkedIn";
    } else if (hostname.includes("indeed.com")) {
      result.title = "Indeed Job";
    } else if (
      hostname.includes("brightermonday.co.ke") ||
      hostname.includes("brightermonday.com")
    ) {
      result.title = "BrighterMonday Job";
    } else if (hostname.includes("fuzu.com")) {
      result.title = "Fuzu Job";
    } else if (hostname.includes("myjobmag.com")) {
      result.title = "MyJobMag Job";
    } else if (
      hostname.includes("campusbiz.co.ke") ||
      hostname.includes("campusbiz.com")
    ) {
      result.title = "CampusBiz Job";
    } else if (hostname.includes("pigiame.co.ke")) {
      result.title = "PigiaMe Job";
    } else if (hostname.includes("glassdoor.com")) {
      result.title = "Glassdoor Job";
    } else if (hostname.includes("careers") || hostname.includes("jobs")) {
      // Likely a company career page
      const domain = hostname.replace("www.", "").split(".")[0];
      result.title = `${
        domain.charAt(0).toUpperCase() + domain.slice(1)
      } Career Page`;
    }
  } catch (error) {
    console.log("Could not fetch page, CORS restrictions apply");
  }

  return result;
}

/**
 * Extract company name from job metadata
 * Attempts to extract company name from title or description
 */
export function extractCompanyName(metadata: JobMetadata): string | undefined {
  if (!metadata.title) return undefined;

  // Common patterns in job titles
  const patterns = [
    /at\s+([^-|]+)/i, // "Software Engineer at Company"
    /-\s*([^|]+)/i, // "Software Engineer - Company"
    /\|\s*([^-]+)/i, // "Software Engineer | Company"
  ];

  for (const pattern of patterns) {
    const match = metadata.title.match(pattern);
    if (match && match[1]) {
      return match[1].trim();
    }
  }

  return undefined;
}

/**
 * Extract job title from metadata
 * Attempts to extract the job title from the full title
 */
export function extractJobTitle(metadata: JobMetadata): string | undefined {
  if (!metadata.title) return undefined;

  // Remove company information and clean up
  const cleanTitle = metadata.title
    .split(/\s+[-|]\s+/)[0] // Take first part before dash or pipe
    .split(/\s+at\s+/i)[0] // Remove "at Company"
    .trim();

  return cleanTitle || metadata.title;
}

/**
 * Auto-fill application form with metadata
 * Returns an object with extracted information
 */
export async function autoFillFromUrl(url: string) {
  const metadata = await fetchJobMetadata(url);

  return {
    job_link: url,
    company_name: extractCompanyName(metadata) || "",
    job_title: extractJobTitle(metadata) || "",
    company_logo: metadata.image || undefined,
  };
}
