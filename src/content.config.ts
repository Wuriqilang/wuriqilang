import { defineCollection } from "astro:content";

import { z } from "astro/zod";
import { glob } from "astro/loaders";

const from = (folder: string) =>
  glob({
    pattern: "**/*.{md,mdx}",
    base: "./src/content/" + folder,
    generateId: ({ entry }) => entry.replace(/\.mdx?$/, "").toLowerCase(),
  });

const blogCollection = defineCollection({
  loader: from("blog"),
  schema: z.object({
    title: z.string(),
    meta_title: z.string().optional(),
    description: z.string().optional(),
    date: z.coerce.date().optional(),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    series: z.string().optional(),
    part: z.number().int().positive().optional(),
    author: z.string().default("乌日其浪"),
    categories: z.array(z.string()).default(["others"]),
    tags: z.array(z.string()).default(["others"]),
    draft: z.boolean().optional(),
  }),
});

// Pages collection schema
const pagesCollection = defineCollection({
  loader: from("pages"),
  schema: z.object({
    title: z.string(),
    meta_title: z.string().optional(),
    description: z.string().optional(),
    image: z.string().optional(),
    draft: z.boolean().optional(),
  }),
});

// Export collections
export const collections = {
  blog: blogCollection,
  homepage: defineCollection({ loader: from("homepage") }),
  sections: defineCollection({ loader: from("sections") }),
  pages: pagesCollection,
};
