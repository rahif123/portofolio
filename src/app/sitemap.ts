import type { MetadataRoute } from "next";
import { profile, projects, home } from "@/content/portfolio";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return (["en", "id"] as const).flatMap((l) =>
    ["", ...projects.map((p) => "projects/" + p.slug + "/")].map((path) => ({
      url: profile.origin + home(l) + path,
      alternates: {
        languages: {
          en: profile.origin + "/" + path,
          id: profile.origin + "/id/" + path,
        },
      },
    })),
  );
}
