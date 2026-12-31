// @ts-check

import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";
import fs from "node:fs";
import path from "node:path";
import pagefind from "./src/integrations/pagefind.mjs";

// Build a map of URLs to lastmod dates from content frontmatter
function getLastModDates() {
  const contentDir = "./src/content";
  /** @type {Map<string, Date>} */
  const dateMap = new Map();

  /** @param {string} dir @param {string} urlPath */
  function processDirectory(dir, urlPath = "") {
    if (!fs.existsSync(dir)) return;

    const entries = fs.readdirSync(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        processDirectory(fullPath, `${urlPath}/${entry.name}`);
      } else if (entry.name === "index.md" || entry.name === "index.mdx") {
        const content = fs.readFileSync(fullPath, "utf-8");
        const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);

        if (frontmatterMatch) {
          const frontmatter = frontmatterMatch[1];
          const updatedDateMatch =
            frontmatter.match(/updatedTime:\s*['"](.+?)['"]/) ??
            frontmatter.match(/updatedDate:\s*['"](.+?)['"]/);

          if (updatedDateMatch) {
            const date = new Date(updatedDateMatch[1]);
            if (!isNaN(date.getTime())) {
              // urlPath directly maps to URL pathname
              dateMap.set(urlPath + "/", date);
            }
          }
        }
      }
    }
  }

  processDirectory(contentDir);
  return dateMap;
}

const lastModDates = getLastModDates();

/**
 * WordPress served the sitemap at /sitemap.xml and /sitemap_index.xml, where
 * search engines and Search Console still look for it. Copies the sitemap index
 * to both paths.
 * @returns {import("astro").AstroIntegration}
 */
function legacySitemapPaths() {
  return {
    name: "legacy-sitemap-paths",
    hooks: {
      "astro:build:done": async ({ dir }) => {
        const index = new URL("sitemap-index.xml", dir);
        for (const name of ["sitemap.xml", "sitemap_index.xml"]) {
          await fs.promises.copyFile(index, new URL(name, dir));
        }
      },
    },
  };
}

// Code block language labels; other languages (and plaintext) get no label
const codeLanguageLabels = new Map([
  ["bash", "Bash"],
  ["bat", "Batch"],
  ["cpp", "C++"],
  ["csharp", "C#"],
  ["css", "CSS"],
  ["diff", "Diff"],
  ["docker", "Dockerfile"],
  ["go", "Go"],
  ["graphql", "GraphQL"],
  ["html", "HTML"],
  ["ini", "INI"],
  ["java", "Java"],
  ["javascript", "JavaScript"],
  ["json", "JSON"],
  ["jsx", "JSX"],
  ["powershell", "PowerShell"],
  ["proto", "Protobuf"],
  ["python", "Python"],
  ["rust", "Rust"],
  ["scss", "SCSS"],
  ["sql", "SQL"],
  ["toml", "TOML"],
  ["tsx", "TSX"],
  ["typescript", "TypeScript"],
  ["xml", "XML"],
  ["yaml", "YAML"],
]);

// Window-style dots in the code block bar, [fill, stroke], as on the WordPress site
const codeBarDots = [
  ["#ff5f56", "#e0443e"],
  ["#ffbd2e", "#dea123"],
  ["#27c93f", "#1aab29"],
];

/**
 * Builds a hast element, for the markup the transformer below adds
 * @param {string} tagName
 * @param {import("hast").Properties} properties
 * @param {import("hast").ElementContent[]} [children]
 * @returns {import("hast").Element}
 */
const h = (tagName, properties, children = []) => ({
  type: "element",
  tagName,
  properties,
  children,
});

/**
 * Wraps each highlighted code block in a `.code-block` div, with a bar of
 * decorative dots on top and the language label below. The bar also hosts the
 * copy button BlogPost.astro adds. Both sit outside the pre, so they stay in
 * place while the code scrolls horizontally.
 * Astro caches rendered Markdown and doesn't notice edits to this function;
 * run `yarn build --force` after changing it.
 * @type {NonNullable<import("astro").ShikiConfig["transformers"]>[number]}
 */
const codeBlockWrapper = {
  name: "code-block-wrapper",
  root(root) {
    const [pre] = root.children;
    if (pre?.type !== "element" || pre.tagName !== "pre") return;

    const dots = h(
      "svg",
      { class: "code-dots", width: 54, height: 14, viewBox: "0 0 54 14", ariaHidden: "true" },
      codeBarDots.map(([fill, stroke], i) =>
        h("circle", { cx: String(7 + 20 * i), cy: "7", r: "6", fill, stroke, strokeWidth: "0.5" }),
      ),
    );
    const label = codeLanguageLabels.get(String(pre.properties.dataLanguage));
    root.children[0] = h("div", { class: "code-block" }, [
      h("div", { class: "code-bar" }, [dots]),
      pre,
      ...(label ? [h("span", { class: "code-lang", dataPagefindIgnore: "" }, [{ type: "text", value: label }])] : []),
    ]);
  },
};

// https://astro.build/config
export default defineConfig({
  site: "https://www.wisdomgeek.com",
  // Astro 7 defaults to "jsx", which drops whitespace between elements on
  // separate lines; keep the HTML-aware behavior the templates were written for
  compressHTML: true,
  integrations: [
    mdx(),
    sitemap({
      // The home page, pages, posts and categories. Tag, author and further list
      // pages only repeat posts, and the search page is noindex
      filter: (page) => !/^\/(?:search|tag|author)\/|\/page\/\d+\/$/.test(new URL(page).pathname),
      serialize(item) {
        // Extract path from full URL
        const url = new URL(item.url);
        const pathname = url.pathname;

        // Look up lastmod date
        const lastmod = lastModDates.get(pathname);
        if (lastmod) {
          item.lastmod = lastmod.toISOString();
        }

        return item;
      },
    }),
    // Runs after the sitemap integration, which writes the index it copies
    legacySitemapPaths(),
    pagefind(),
  ],
  markdown: {
    shikiConfig: {
      // VS Code's Dark+ colors, as on the WordPress site
      theme: "dark-plus",
      transformers: [codeBlockWrapper],
    },
  },
});
