import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
	// Load blog posts from markdown files (each post is in its own directory with index.md)
	// Use `npm run fetch-wordpress` to fetch latest posts from WordPress
	loader: glob({ base: './src/content', pattern: '**/index.{md,mdx}' }),
		// Type-check frontmatter using a schema
	schema: ({ image }) => z.object({
		title: z.string(),
		// Exact <title> and social title, for posts that don't use "<title> - Wisdom Geek"
		seoTitle: z.string().optional(),
		description: z.string(),
		pubDate: z.coerce.date(),
		updatedDate: z.coerce.date().optional(),
		// Exact moments, in UTC, for search engines and the feed. The dates above are
		// what readers see: the day it was for the author, in several time zones over the years
		pubTime: z.coerce.date().optional(),
		updatedTime: z.coerce.date().optional(),
		heroImage: image().optional(),
		// For link previews, if not the top image: the page prints the title on top of that one
		shareImage: image().optional(),
		author: z.string().optional(),
		categories: z.array(z.string()).optional(),
		// Names of the post's deepest category (in categoryPaths) and its ancestors, top level first
		categoryHierarchy: z.array(z.string()).optional(),
		// Archive path of each entry in `categories` (same order), taken from the
		// WordPress term links, e.g. "development/web-development/javascript"
		categoryPaths: z.array(z.string()).optional(),
		// Slugs come from WordPress and match the live /tag/<slug>/ URLs
		tags: z.array(z.object({ name: z.string(), slug: z.string() })).optional(),
	}),
});

export const collections = { blog };
