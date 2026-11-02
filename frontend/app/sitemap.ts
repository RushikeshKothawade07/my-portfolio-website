import { MetadataRoute } from "next";
import { initialProfile } from "../data/initialProfile";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://rushikesh.dev";

  const projectUrls = initialProfile.projects.map((project) => ({
    url: `${baseUrl}/projects/${project.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 1.0,
    },
    ...projectUrls,
  ];
}
