/** Job details and service types live inside their parent pages; build links here so they stay consistent. */
export const jobPath = (jobId: string) => `/jobs?job=${encodeURIComponent(jobId)}`;
export const servicePath = (category: string, subcategory?: string | null) =>
  `/services/${category}${subcategory ? `?type=${encodeURIComponent(subcategory)}` : ''}`;
