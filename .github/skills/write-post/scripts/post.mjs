#!/usr/bin/env node
// Creates, dates and checks posts, so that their metadata is always consistent.
// Run it from the root of the repository; it needs `yarn install` to have run:
//
//   post.mjs topics
//   post.mjs list [<category>]
//   post.mjs new --title "…" --description "…" --category <path> [--category <path>]
//                [--tags "javascript, node"] [--seo-title "…"] [--slug …]
//                [--image picture.jpg] [--new-category "Name"] [--dry-run]
//   post.mjs set <post> [--title "…"] [--seo-title "…"] [--description "…"]
//                [--tags "…"] [--dry-run]
//   post.mjs image <post> [--image picture.jpg]
//   post.mjs date <post>
//   post.mjs check <post>
//   post.mjs screenshots <post>
//
// <post> is the post's address, such as /development/my-post/, or its folder.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import sharp from 'sharp';
import { findBrowser, withPage } from './browser.mjs';

const ROOT = path.resolve(import.meta.dirname, '../../../..');
const CONTENT = path.join(ROOT, 'src/content');
const SITE = 'https://www.wisdomgeek.com';
const TITLE_SUFFIX = ' - Wisdom Geek';
const AUTHOR = 'Saransh Kataria';
// Dates are the day it is for the author, wherever this runs
const TIME_ZONE = 'America/Los_Angeles';

// About what Google shows of a title and a description
const MAX_PAGE_TITLE = 60;
const DESCRIPTION = { min: 110, max: 160 };

const HERO = { width: 1600, height: 900 };
const SHARE = { width: 1200, height: 630 };
const MAX_PICTURE_BYTES = 500_000;
const GRADIENTS = [
	['#14213d', '#4361ee'],
	['#0f3d4c', '#25a3c7'],
	['#2a2d4f', '#6c76b8'],
	['#2d1b5e', '#7b4fd8'],
	['#0d3b3b', '#2a9d8f'],
	['#43203a', '#b8476f'],
];
// Screenshots are cut into parts of this height, and those of phones put next to
// each other: tall pictures get scaled down until they're hard to read
const PART_HEIGHT = 1500;
const SCREENS = {
	desktop: { width: 1280, height: 900, columns: 1 },
	phone: { width: 390, height: 844, columns: 4 },
};

// What the site calls a language, if people often write it differently
const LANGUAGES = {
	js: 'javascript',
	ts: 'typescript',
	py: 'python',
	yml: 'yaml',
	sh: 'bash',
	shell: 'bash',
	zsh: 'bash',
	console: 'bash',
	ps1: 'powershell',
	pwsh: 'powershell',
	cmd: 'bat',
	batch: 'bat',
};

class UserError extends Error {}

// ── Posts ───────────────────────────────────────────────────────────────────

// Frontmatter is one `key: value` per line, with text in single quotes. The
// order is that of the posts from WordPress
const TEXT_FIELDS = [
	...['title', 'seoTitle', 'description', 'pubDate', 'updatedDate', 'pubTime', 'updatedTime'],
	...['heroImage', 'shareImage', 'author'],
];
const FIELDS = [...TEXT_FIELDS, 'categories', 'categoryHierarchy', 'categoryPaths', 'tags'];
const unquote = (value) => value.replace(/^'([\s\S]*)'$/, '$1').replace(/''/g, "'");
const quote = (value) => `'${value.replace(/'/g, "''")}'`;

function readPost(dir) {
	const file = path.join(dir, 'index.md');
	const source = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
	const match = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
	if (!match) throw new UserError(`${file} has no frontmatter between --- lines`);
	const fields = new Map(
		match[1].split('\n').map((line) => {
			const colon = line.indexOf(':');
			return [line.slice(0, colon), line.slice(colon + 1).trim()];
		}),
	);
	const text = (key) => (fields.has(key) ? unquote(fields.get(key)) : undefined);
	const list = (key) => {
		try {
			return JSON.parse(fields.get(key) || '[]');
		} catch {
			throw new UserError(`${key} in ${file} has to be a list like ["One","Two"]`);
		}
	};
	return {
		dir,
		file,
		id: path.relative(CONTENT, dir).split(path.sep).join('/'),
		fields,
		body: match[2],
		text,
		categories: list('categories'),
		paths: list('categoryPaths'),
		hierarchy: list('categoryHierarchy'),
		tags: [...(fields.get('tags') ?? '').matchAll(/name: "([^"]*)", slug: "([^"]*)"/g)].map(
			([, name, slug]) => ({ name, slug }),
		),
	};
}

function writePost({ file, fields, body }) {
	const position = ([key]) => (FIELDS.includes(key) ? FIELDS.indexOf(key) : FIELDS.length);
	const lines = [...fields].sort((a, b) => position(a) - position(b)).map(([key, value]) => `${key}: ${value}`);
	const frontmatter = lines.join('\n');
	fs.writeFileSync(file, `---\n${frontmatter}\n---\n${body}`);
}

function allPosts() {
	return fs
		.readdirSync(CONTENT, { recursive: true })
		.filter((file) => path.basename(file) === 'index.md')
		.map((file) => readPost(path.join(CONTENT, path.dirname(file))));
}

function findPost(name) {
	if (!name) throw new UserError('Which post? Give its address or folder');
	const address = name.replace(SITE, '').replace(/\\/g, '/').replace(/^\/|\/(index\.md)?$/g, '');
	for (const dir of [path.join(CONTENT, address), path.resolve(name)]) {
		if (fs.existsSync(path.join(dir, 'index.md'))) return readPost(dir);
	}
	throw new UserError(`No post at ${name}`);
}

const tagField = (tags) =>
	`[${tags.map(({ name, slug }) => `{ name: ${JSON.stringify(name)}, slug: ${JSON.stringify(slug)} }`).join(', ')}]`;

// "javascript, Node" -> tags, spelled as in other posts
function parseTags(text, posts, { warnings }) {
	const known = new Map(posts.flatMap((post) => post.tags).map((tag) => [tag.slug, tag.name]));
	const names = text.split(',').map((name) => name.trim());
	const tags = names.filter(Boolean).map((name) => ({ slug: slugify(name), name: known.get(slugify(name)) ?? name }));
	const added = tags.filter((tag) => !known.has(tag.slug)).map((tag) => tag.name);
	if (added.length) warnings.push(`No other post has these tags: ${added.join(', ')}`);
	return tags;
}

// Name of every category by its path, e.g. "development/vs-code" -> "VS Code"
function categoryNames(posts) {
	const names = new Map();
	for (const { categories, paths, hierarchy } of posts) {
		paths.forEach((categoryPath, i) => names.set(categoryPath, categories[i]));
		const segments = paths.find((p) => p.split('/').length === hierarchy.length)?.split('/') ?? [];
		segments.forEach((_, i) => names.set(segments.slice(0, i + 1).join('/'), hierarchy[i]));
	}
	return names;
}

const slugify = (text) =>
	text
		.normalize('NFKD')
		.toLowerCase()
		.replace(/[\u0300-\u036f'’‘"“”`]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');

const CODE_BLOCK = /^( *)(`{3,}|~{3,})(.*)\n[\s\S]*?^\1\2\s*$/gm;
const withoutCode = (body) => body.replace(CODE_BLOCK, '');
const countWords = (body) =>
	withoutCode(body)
		.replace(/<[^>]+>|\]\([^)]*\)/g, ' ')
		.split(/\s+/)
		.filter((word) => /[\p{L}\p{N}]/u.test(word)).length;

// The ids Astro gives the headings, for links to a part of a post
function headingIds(body) {
	const ids = new Set();
	for (const [, heading] of withoutCode(body).matchAll(/^(?:[\s>*-]|\d+\.)*#+ +(.*)$/gm)) {
		const id = heading
			.replace(/\[([^\]]*)\]\([^)]*\)|<[^>]+>/g, '$1')
			.trim()
			.toLowerCase()
			.replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '')
			.replace(/ /g, '-');
		let unique = id;
		for (let i = 1; ids.has(unique); i++) unique = `${id}-${i}`;
		ids.add(unique);
	}
	return ids;
}

// ── Dates ───────────────────────────────────────────────────────────────────

const day = (date) =>
	date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: '2-digit', timeZone: TIME_ZONE });
const moment = (date) => date.toISOString().replace(/\.\d+Z$/, 'Z');

// Whether a git command succeeds
function git(...args) {
	try {
		execFileSync('git', args, { cwd: ROOT, stdio: 'ignore', timeout: 30_000 });
		return true;
	} catch {
		return false;
	}
}

// Posts on main are live, so their publish date is final
const isPublished = ({ id }) => git('cat-file', '-e', `origin/main:src/content/${id}/index.md`);

function setDates(fields, updatedOnly) {
	const now = new Date();
	for (const kind of updatedOnly ? ['updated'] : ['pub', 'updated']) {
		fields.set(`${kind}Date`, quote(day(now)));
		fields.set(`${kind}Time`, quote(moment(now)));
	}
}

// ── Images ──────────────────────────────────────────────────────────────────

const hash = (text) => [...text].reduce((sum, char) => (sum * 31 + char.codePointAt(0)) >>> 0, 7);
const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const base64 = (file) => fs.readFileSync(path.join(ROOT, file)).toString('base64');

async function drawImages(post) {
	if (!findBrowser()) {
		throw new UserError('Needs Edge or Chrome to draw the image. Set BROWSER_PATH, or give a picture with --image');
	}
	const title = post.text('title');
	const [from, to] = GRADIENTS[hash(post.id) % GRADIENTS.length];
	const values = {
		title: escapeHtml(title),
		titleSize: title.length <= 40 ? 88 : title.length <= 65 ? 74 : title.length <= 90 ? 62 : 52,
		from,
		to,
		font: base64('public/fonts/roboto-slab-latin.woff2'),
		logo: base64('src/assets/logo.png'),
	};
	const template = fs.readFileSync(path.join(import.meta.dirname, '../assets/post-image.html'), 'utf8');
	const html = template.replace(/\{\{(\w+)\}\}/g, (_, key) => values[key]);
	const [hero, share] = await withPage(async (page) => {
		const url = `data:text/html;base64,${Buffer.from(html).toString('base64')}`;
		await page.open(url, HERO.width, HERO.height + SHARE.height);
		return [await page.picture(HERO), await page.picture({ ...SHARE, top: HERO.height })];
	});
	removeImages(post);
	// Not PNG: a small enough palette shows bands in the gradient
	const jpeg = { quality: 88, chromaSubsampling: '4:4:4', mozjpeg: true };
	await sharp(hero).jpeg(jpeg).toFile(path.join(post.dir, 'hero.jpg'));
	await sharp(share).jpeg(jpeg).toFile(path.join(post.dir, 'share.jpg'));
	setImages(post, './hero.jpg', './share.jpg');
}

// Uses the author's picture. Link previews load it as is, so it's kept to a
// format and size every app can handle
async function usePicture(post, file) {
	if (!fs.existsSync(file)) throw new UserError(`No picture at ${file}`);
	const picture = sharp(fs.readFileSync(file)).rotate();
	const { width, format, hasAlpha } = await picture.metadata();
	const fits =
		['jpeg', 'png'].includes(format) && width <= HERO.width && fs.statSync(file).size <= MAX_PICTURE_BYTES;
	const png = fits ? format === 'png' : hasAlpha;
	const name = png ? 'hero.png' : 'hero.jpg';
	const data = fits
		? fs.readFileSync(file)
		: await picture
				.resize({ width: HERO.width, withoutEnlargement: true })
				.toFormat(png ? 'png' : 'jpeg', { quality: 85 })
				.toBuffer();
	removeImages(post);
	fs.writeFileSync(path.join(post.dir, name), data);
	setImages(post, `./${name}`);
}

function removeImages({ dir }) {
	for (const file of fs.readdirSync(dir)) {
		if (/^(hero|share)\.\w+$/.test(file)) fs.rmSync(path.join(dir, file));
	}
}

function setImages(post, hero, share) {
	post.fields.set('heroImage', quote(hero));
	if (share) post.fields.set('shareImage', quote(share));
	else post.fields.delete('shareImage');
	writePost(post);
}

// ── Commands ────────────────────────────────────────────────────────────────

const cleanPath = (text) => text.replace(/^\/|\/$/g, '');
// As on the site, a category has the posts of the ones below it too
const isIn = (post, category) => post.paths.some((categoryPath) => `${categoryPath}/`.startsWith(`${category}/`));

function topics() {
	const posts = allPosts();
	console.log('Categories, with their number of posts');
	for (const [categoryPath, name] of [...categoryNames(posts)].sort()) {
		console.log(`  ${categoryPath}  ${name} (${posts.filter((post) => isIn(post, categoryPath)).length})`);
	}
	const tags = new Map();
	for (const { name } of posts.flatMap((post) => post.tags)) tags.set(name, (tags.get(name) ?? 0) + 1);
	const shared = [...tags].filter(([, number]) => number > 1).sort(([, a], [, b]) => b - a);
	console.log(`Tags that more than one post has\n  ${shared.map(([name, number]) => `${name} (${number})`).join(', ')}`);
}

function list(category) {
	const published = (post) => new Date(post.text('pubTime') ?? post.text('pubDate'));
	const posts = allPosts()
		.filter((post) => !category || isIn(post, cleanPath(category)))
		.sort((a, b) => published(b) - published(a));
	if (!posts.length) throw new UserError(`No posts in ${category}. List the categories with \`topics\``);
	for (const post of posts.slice(0, 10)) {
		const tags = post.tags.map((tag) => tag.name).join(', ') || 'none';
		console.log(`/${post.id}/  ${post.text('pubDate')}, ${countWords(post.body)} words, tags: ${tags}`);
	}
}

async function create(options) {
	const { title, description } = options;
	const paths = (options.category ?? []).map(cleanPath);
	if (!title || !description || !paths.length) {
		throw new UserError('A new post needs --title, --description and --category');
	}
	const posts = allPosts();
	const names = categoryNames(posts);
	for (const categoryPath of paths.filter((p) => !names.has(p))) {
		const parent = categoryPath.split('/').slice(0, -1).join('/');
		if (!options['new-category'] || (parent && !names.has(parent))) {
			throw new UserError(
				`There is no category ${categoryPath}. List them with \`topics\`, or name a new one with --new-category`,
			);
		}
		names.set(categoryPath, options['new-category']);
	}

	const slug = options.slug ?? slugify(title);
	// The first category is the main one and gives the post its address
	const [main] = paths;
	const id = `${main}/${slug}`;
	const taken = posts.find((post) => post.id.split('/').at(-1) === slug);
	if (taken) throw new UserError(`There is already a post at /${taken.id}/. Choose another --slug, or update that one`);
	const redirects = fs.readFileSync(path.join(ROOT, 'public/_redirects'), 'utf8');
	if (redirects.split('\n').some((line) => line.split(/\s+/)[0].replace(/\/$/, '') === `/${id}`)) {
		throw new UserError(`/${id}/ is redirected in public/_redirects, which would hide the post. Choose another --slug`);
	}

	console.log(`/${id}/`);
	const problems = { errors: [], warnings: [] };
	checkTexts({ title, seoTitle: options['seo-title'], description }, posts, problems);
	const tags = parseTags(options.tags ?? '', posts, problems);
	printProblems(problems);
	if (problems.errors.length) throw new UserError('Nothing created. Fix the errors first');
	if (options['dry-run']) return;

	const fields = new Map([['title', quote(title)]]);
	if (options['seo-title']) fields.set('seoTitle', quote(options['seo-title']));
	fields.set('description', quote(description));
	setDates(fields);
	fields.set('author', quote(AUTHOR));
	fields.set('categories', JSON.stringify(paths.map((p) => names.get(p))));
	fields.set(
		'categoryHierarchy',
		JSON.stringify(main.split('/').map((_, i, segments) => names.get(segments.slice(0, i + 1).join('/')))),
	);
	fields.set('categoryPaths', JSON.stringify(paths));
	fields.set('tags', tagField(tags));

	const dir = path.join(CONTENT, id);
	fs.mkdirSync(dir, { recursive: true });
	const post = { dir, file: path.join(dir, 'index.md'), id, fields, body: '\n', text: (key) => unquote(fields.get(key)) };
	writePost(post);
	try {
		await image(post, options);
	} catch (error) {
		fs.rmSync(post.file);
		throw error;
	}
	console.log(`Created ${path.relative(ROOT, post.file)}. Write the post below the frontmatter`);
}

// Changes the metadata of a post
async function set(post, options) {
	const texts = {
		title: options.title ?? post.text('title'),
		seoTitle: options['seo-title'] ?? post.text('seoTitle'),
		description: options.description ?? post.text('description'),
	};
	const newTitle = texts.title !== post.text('title');
	const posts = allPosts();
	console.log(`/${post.id}/`);
	const problems = { errors: [], warnings: [] };
	checkTexts(texts, posts.filter((other) => other.id !== post.id), problems);
	if (newTitle && texts.seoTitle && options['seo-title'] === undefined) {
		problems.warnings.push('The page title stays the same. Change it with --seo-title, or remove it with --seo-title=""');
	}
	const tags = options.tags === undefined ? undefined : parseTags(options.tags, posts, problems);
	printProblems(problems);
	if (problems.errors.length) throw new UserError('Nothing changed. Fix the errors first');
	if (options['dry-run']) return;

	for (const [key, text] of Object.entries(texts)) {
		if (text) post.fields.set(key, quote(text));
		else post.fields.delete(key);
	}
	if (tags) post.fields.set('tags', tagField(tags));
	writePost(post);
	// The branded image for link previews has the title in it
	if (newTitle && post.fields.has('shareImage')) await drawImages(post);
	console.log('Changed');
}

async function image(post, options) {
	await (options.image ? usePicture(post, path.resolve(options.image)) : drawImages(post));
}

function date(post) {
	// A post that was committed may have been published since main was last fetched
	if (git('ls-files', '--error-unmatch', post.file) && !git('fetch', '--quiet', 'origin', 'main')) {
		console.log('  warning Could not fetch main from GitHub. If the post is live already, check its publish date');
	}
	const published = isPublished(post);
	setDates(post.fields, published);
	writePost(post);
	console.log(
		published
			? `Update date set to ${post.text('updatedDate')}. It keeps its publish date, ${post.text('pubDate')}`
			: `Publish date set to ${post.text('pubDate')}`,
	);
}

// ── Checks ──────────────────────────────────────────────────────────────────

const plain = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// Shows the title and description as search results do, and checks them
function checkTexts({ title, seoTitle, description }, others, { errors, warnings }) {
	const pageTitle = seoTitle || title + TITLE_SUFFIX;
	if (seoTitle) console.log(`  Title: ${title}`);
	console.log(`  Page title (${pageTitle.length} characters): ${pageTitle}`);
	console.log(`  Description (${description.length} characters): ${description}`);
	if (pageTitle.length > MAX_PAGE_TITLE) {
		const fix = seoTitle
			? `the seoTitle to ${MAX_PAGE_TITLE}`
			: `the title to ${MAX_PAGE_TITLE - TITLE_SUFFIX.length}, or set a seoTitle`;
		warnings.push(`Google cuts page titles at about ${MAX_PAGE_TITLE} characters. Shorten ${fix}`);
	}
	if (description.length < DESCRIPTION.min || description.length > DESCRIPTION.max) {
		errors.push(`The description needs ${DESCRIPTION.min} to ${DESCRIPTION.max} characters`);
	}
	for (const other of others) {
		if (other.text('description') === description) errors.push(`Same description as /${other.id}/`);
		if (plain(other.text('title')) === plain(title)) errors.push(`Same title as /${other.id}/`);
	}
}

function printProblems({ errors, warnings }) {
	for (const message of new Set(errors)) console.log(`  ERROR ${message}`);
	for (const message of new Set(warnings)) console.log(`  warning ${message}`);
}

async function openLink(url) {
	try {
		const response = await fetch(url, {
			headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143.0 Safari/537.36' },
			signal: AbortSignal.timeout(20_000),
		});
		const { ok, status } = response;
		const id = decodeURIComponent(new URL(url).hash.slice(1));
		// Links to a text or to lines of code on GitHub have no id in the page
		if (!ok || !id || /^(:~:|L\d)/.test(id)) {
			await response.body?.cancel();
			return { status };
		}
		const pattern = `\\s(id|name)=["']?(user-content-)?${id.replace(/[^\w-]/g, '\\$&')}["'\\s>]`;
		return { status, noSection: !new RegExp(pattern).test(await response.text()) };
	} catch (error) {
		return { status: error.cause?.code ?? error.name };
	}
}

async function check(post) {
	const problems = { errors: [], warnings: [] };
	const { errors, warnings } = problems;
	const others = allPosts().filter((other) => other.id !== post.id);
	const names = categoryNames(others);
	const text = (key) => post.text(key) ?? '';
	const prose = withoutCode(post.body).replace(/`[^`\n]+`/g, '');

	// Title and search description
	console.log(`/${post.id}/`);
	if (!text('title')) errors.push('No title');
	checkTexts({ title: text('title'), seoTitle: text('seoTitle'), description: text('description') }, others, problems);
	const opening = plain(withoutCode(post.body).replace(/^#+ .*$/gm, ''));
	if (text('description') && opening.startsWith(plain(text('description')).slice(0, 60))) {
		errors.push('The description repeats the start of the post');
	}

	for (const key of TEXT_FIELDS) {
		if (post.fields.has(key) && !/^'(?:[^']|'')*'$/.test(post.fields.get(key))) {
			errors.push(`${key} has to be in single quotes, with every apostrophe in it doubled. \`set\` does that`);
		}
	}

	// Dates
	for (const kind of ['pub', 'updated']) {
		const time = new Date(text(`${kind}Time`));
		if (Number.isNaN(time.valueOf())) errors.push(`No valid ${kind}Time. Run \`date\``);
		else if (time > new Date()) errors.push(`${kind}Time is in the future. Run \`date\``);
		// Up to a day and a half apart is fine: older posts were written in other time zones
		else if (Math.abs(time - new Date(`${text(`${kind}Date`)} 12:00 UTC`)) > 36 * 3_600_000) {
			errors.push(`${kind}Date and ${kind}Time are different days. Run \`date\``);
		} else if (kind === 'pub' && new Date() - time > 24 * 3_600_000 && !isPublished(post)) {
			warnings.push('The publish date is more than a day old. Run `date` before publishing');
		}
	}

	// Categories and tags
	if (!post.paths.length) errors.push('No category');
	if (post.categories.length !== post.paths.length) errors.push('categories and categoryPaths differ in length');
	post.paths.forEach((categoryPath, i) => {
		const name = names.get(categoryPath);
		if (!name) warnings.push(`No other post is in the category ${post.categories[i]} (${categoryPath})`);
		else if (name !== post.categories[i]) errors.push(`${categoryPath} is called "${name}", not "${post.categories[i]}"`);
	});
	const folder = post.id.split('/').slice(0, -1).join('/');
	if (!post.paths.includes(folder)) errors.push(`The folder, ${folder}, is not one of its categories`);
	if (!post.tags.length) warnings.push('No tags');
	if (post.tags.length > 5) warnings.push(`${post.tags.length} tags; most posts have 1 to 4`);
	for (const { name, slug } of post.tags) if (slugify(name) !== slug) errors.push(`Tag "${name}" has the slug "${slug}"`);

	// Images
	const hero = text('heroImage');
	for (const file of [hero, text('shareImage')].filter(Boolean)) {
		const full = path.join(post.dir, file);
		if (!fs.existsSync(full)) errors.push(`${file} is missing`);
		else if ((await sharp(full).metadata()).width < SHARE.width) warnings.push(`${file} is less than ${SHARE.width}px wide`);
	}
	if (!hero) errors.push('No top image. Run `image`');

	// The text
	const words = countWords(post.body);
	console.log(`  Text: ${words} words`);
	if (words < 40) errors.push('The post is empty or very short');
	for (const [, , , language] of post.body.matchAll(CODE_BLOCK)) {
		const name = language.trim();
		if (!name) errors.push('A code block has no language. Use `text` if none fits');
		else if (LANGUAGES[name]) errors.push(`Write \`${LANGUAGES[name]}\` instead of \`${name}\` for the language of code`);
	}
	let level = 1;
	for (const [, marks, heading] of prose.matchAll(/^(#+) +(.*)$/gm)) {
		if (marks.length === 1) errors.push(`"${heading}" is a level 1 heading; the title is the only one`);
		else if (marks.length > level + 1) errors.push(`"${heading}" skips a heading level`);
		if (/^(introduction|conclusion|summary|final thoughts)\W*$/i.test(heading)) warnings.push(`Heading "${heading}" says nothing`);
		level = marks.length;
	}
	for (const [, alt, file] of prose.matchAll(/!\[([^\]]*)\]\(([^)\s]+)/g)) {
		if (!alt.trim()) errors.push(`${file} has no alt text`);
		if (!/^https?:/.test(file) && !fs.existsSync(path.join(post.dir, file))) errors.push(`${file} is missing`);
		if (/^https?:/.test(file)) errors.push(`${file} is loaded from another site. Save it next to the post`);
	}
	if (/\b(TODO|TBD|FIXME)\b|\[(\.\.\.|…)\]|lorem ipsum/.test(prose)) errors.push('There is a placeholder left');
	if (/\bcomments?\b.{0,20}\bbelow\b|\bin the comments\b|\b(leave|drop)\b.{0,12}\bcomment/i.test(prose)) {
		errors.push('It invites comments, which the site does not have');
	}

	// Links
	const links = [
		// Addresses can have brackets in them, as some of Wikipedia's do
		...[...prose.matchAll(/(?<!!)\[[^\]]*\]\(<?((?:\\[()]|\([^()\s]*\)|[^()\s>\\])+)/g)].map(([, href]) =>
			href.replace(/\\(?=[()])/g, ''),
		),
		...[...prose.matchAll(/^\[[^\]^]+\]:\s*<?([^\s>]+)/gm)].map(([, href]) => href),
		...[...prose.matchAll(/<a\s[^>]*href="([^"]+)"/g)].map(([, href]) => href.replace(/&amp;/g, '&')),
	];
	const pages = new Set([
		'/',
		'/author/saranshkataria/',
		...['about', 'contact', 'privacy-policy', 'search'].map((name) => `/${name}/`),
		...[...names.keys(), ...[...others, post].map((other) => other.id)].map((id) => `/${id}/`),
		...[...others, post].flatMap((other) => other.tags).map((tag) => `/tag/${tag.slug}/`),
	]);
	const outside = new Set();
	for (const href of links) {
		if (href.startsWith('./') && fs.existsSync(path.join(post.dir, href))) continue;
		const url = new URL(href, `${SITE}/${post.id}/`);
		if (!/^https?:$/.test(url.protocol)) continue;
		if (url.origin !== SITE) outside.add(url.href);
		else if (/^https?:/.test(href)) errors.push(`Write ${url.pathname} instead of ${href}`);
		else if (!pages.has(decodeURI(url.pathname))) errors.push(`No page at ${url.pathname}. Internal links end with a slash`);
		else if (url.hash) {
			const target = [...others, post].find((other) => `/${other.id}/` === url.pathname);
			if (target && !headingIds(target.body).has(decodeURIComponent(url.hash.slice(1)))) {
				errors.push(`No heading for the link to ${href}`);
			}
		}
	}
	if (!links.some((href) => href.startsWith('/'))) warnings.push('No links to other posts on the site');
	await Promise.all(
		[...outside].map(async (url) => {
			const { status, noSection } = await openLink(url);
			if ([404, 410, 'ENOTFOUND'].includes(status)) errors.push(`Dead link: ${url}`);
			else if (typeof status !== 'number' || status >= 400) warnings.push(`Could not check ${url} (${status}). Open it`);
			else if (noSection) warnings.push(`Could not find the section ${url} links to. Open it`);
		}),
	);
	for (const url of outside) {
		const { hostname, searchParams } = new URL(url);
		if (hostname !== 'amzn.to' && !(/(^|\.)amazon\./.test(hostname) && searchParams.has('tag'))) continue;
		const marked = [...prose.matchAll(/<a\s[^>]*>/g)].some(
			([tag]) => tag.replace(/&amp;/g, '&').includes(url) && /rel="[^"]*sponsored/.test(tag),
		);
		if (!marked) errors.push(`Affiliate link without rel="sponsored nofollow": ${url}`);
	}

	printProblems(problems);
	console.log(errors.length ? '  Not ready' : '  Ready');
	if (errors.length) process.exitCode = 1;
}

// ── Screenshots ─────────────────────────────────────────────────────────────

function buildSite() {
	for (let attempt = 1; ; attempt++) {
		try {
			const astro = path.join(ROOT, 'node_modules/astro/bin/astro.mjs');
			execFileSync(process.execPath, [astro, 'build'], { cwd: ROOT, encoding: 'utf8', stdio: 'pipe', maxBuffer: 1e8 });
			return;
		} catch (error) {
			const output = `${error.stdout}\n${error.stderr}`.trim();
			// On Windows, something else often still has a file open that Astro moves
			if (attempt < 5 && output.includes('EBUSY')) continue;
			throw new UserError(`The build failed:\n${output.split('\n').slice(-25).join('\n')}`);
		}
	}
}

// Builds the site and takes pictures of the post, for a look at the layout
async function screenshots(post) {
	if (!findBrowser()) throw new UserError('Needs Edge or Chrome. Set BROWSER_PATH if it is somewhere else');
	console.log('Building the site, which takes about half a minute…');
	buildSite();
	const { preview } = await import('astro');
	// Not the usual port, which a dev server may have
	const server = await preview({ root: ROOT, logLevel: 'silent', server: { port: 14321 } });
	const folder = path.join(ROOT, 'node_modules/.cache/write-post');
	fs.rmSync(folder, { recursive: true, force: true });
	fs.mkdirSync(folder, { recursive: true });
	try {
		await withPage(async (page) => {
			for (const [screen, { width, height, columns }] of Object.entries(SCREENS)) {
				await page.open(`http://localhost:${server.port}/${post.id}/`, width, height);
				const { needed, end } = await page.run(`
					const text = document.querySelector('.prose').getBoundingClientRect();
					return { needed: document.documentElement.scrollWidth, end: Math.ceil(text.bottom) + 40 };
				`);
				if (needed > width) console.log(`  warning On a ${width} pixel ${screen} screen, the page needs ${needed} and scrolls sideways`);
				for (let first = 0, number = 1; first < end; first += columns * PART_HEIGHT, number++) {
					const parts = [];
					for (let top = first; top < end && parts.length < columns; top += PART_HEIGHT) {
						const input = await page.picture({ top, width, height: Math.min(PART_HEIGHT, end - top) });
						parts.push({ input, left: parts.length * (width + 20), top: 0 });
					}
					const size = { width: parts.length * (width + 20) - 20, height: Math.min(PART_HEIGHT, end - first) };
					const file = path.join(folder, `${screen}-${number}.png`);
					await sharp({ create: { ...size, channels: 3, background: '#888' } }).composite(parts).png().toFile(file);
					console.log(file);
				}
			}
		});
	} finally {
		await server.stop();
	}
}

// ────────────────────────────────────────────────────────────────────────────

const option = { type: 'string' };
try {
	const { positionals, values } = parseArgs({
		allowPositionals: true,
		options: {
			title: option,
			'seo-title': option,
			description: option,
			category: { type: 'string', multiple: true },
			'new-category': option,
			tags: option,
			slug: option,
			image: option,
			'dry-run': { type: 'boolean' },
		},
	});
	const [command, name, ...rest] = positionals;
	const extra = ['new', 'topics'].includes(command) && name ? [name, ...rest] : rest;
	if (extra.length) {
		throw new UserError(
			`These words are left over: ${extra.join(' ')}. Put texts in quotes. In PowerShell, use single quotes and double the apostrophes, as curly quotes end a text in double quotes`,
		);
	}
	if (command === 'topics') topics();
	else if (command === 'list') list(name);
	else if (command === 'new') await create(values);
	else if (command === 'set') await set(findPost(name), values);
	else if (command === 'image') await image(findPost(name), values);
	else if (command === 'date') date(findPost(name));
	else if (command === 'check') await check(findPost(name));
	else if (command === 'screenshots') await screenshots(findPost(name));
	else throw new UserError('Use one of: topics, list, new, set, image, date, check, screenshots. See the top of this file');
} catch (error) {
	if (!(error instanceof UserError) && !error.code?.startsWith('ERR_PARSE_ARGS')) throw error;
	console.error(error.message);
	process.exitCode = 1;
}
