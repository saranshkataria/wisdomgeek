#!/usr/bin/env node
// Shows what people search for and what they find, for titles and search
// descriptions. Run it from the root of the repository:
//
//   research.mjs phrases "clear npx cache" ["delete npx cache" …]
//     What Google and Bing suggest to people typing these words
//   research.mjs pages <address> [<address> …]
//     Title, description and main headings of pages, such as the top results. For
//     questions on Stack Overflow and its sister sites, the top answers
const SUGGESTIONS = {
	Google: 'https://suggestqueries.google.com/complete/search?client=firefox&hl=en&ie=utf-8&oe=utf-8&q=',
	Bing: 'https://api.bing.com/osjson.aspx?mkt=en-US&query=',
};
const MAX_HEADINGS = 15;

async function read(url) {
	try {
		const response = await fetch(url, {
			headers: {
				'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143.0 Safari/537.36',
				'accept-language': 'en-US,en',
			},
			signal: AbortSignal.timeout(20_000),
		});
		return response.ok ? { text: await response.text() } : { problem: response.status };
	} catch (error) {
		return { problem: error.cause?.code ?? error.message };
	}
}

async function phrases(words) {
	console.log(words);
	for (const [engine, url] of Object.entries(SUGGESTIONS)) {
		const { text, problem } = await read(url + encodeURIComponent(words));
		let found;
		try {
			found = JSON.parse(text)[1].join(', ') || 'nothing. Try fewer or other words';
		} catch {
			found = `no usable answer (${problem ?? 'not in the usual format'})`;
		}
		console.log(`  ${engine}: ${found}`);
	}
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', ndash: '–', mdash: '—', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”' };
const toText = (html) =>
	html
		.replace(/<[^>]*>/g, '')
		.replace(/&#(x?)([\da-f]+);/gi, (_, hex, code) => String.fromCodePoint(parseInt(code, hex ? 16 : 10)))
		.replace(/&(\w+);/g, (entity, name) => ENTITIES[name] ?? entity)
		.replace(/\s+/g, ' ')
		.trim();

// These sites don't let scripts read their pages, but have an API for that
const QUESTION = /^https:\/\/(?:www\.)?(stackoverflow|superuser|serverfault|askubuntu|\w+(?=\.stackexchange))\.[\w.]+\/(?:questions|q)\/(\d+)/;
async function question(site, id) {
	const api = (path) => read(`https://api.stackexchange.com/2.3/questions/${id}${path}site=${site}`);
	const [asked, answered] = await Promise.all([api('?'), api('/answers?sort=votes&pagesize=3&filter=withbody&')]);
	const problem = asked.problem ?? answered.problem;
	if (problem) return console.log(`  Could not read it (${problem})`);
	const year = (seconds) => new Date(seconds * 1000).getFullYear();
	for (const { title, creation_date } of JSON.parse(asked.text).items) {
		console.log(`  Question from ${year(creation_date)}: ${toText(title)}`);
	}
	for (const { score, is_accepted, last_activity_date, body } of JSON.parse(answered.text).items) {
		const kind = `${is_accepted ? 'Accepted answer' : 'Answer'}, ${score} votes, ${year(last_activity_date)}`;
		console.log(`  ${kind}: ${toText(body).slice(0, 500)}`);
	}
}

async function page(url) {
	console.log(url);
	const [, site, id] = url.match(QUESTION) ?? [];
	if (id) return question(site, id);
	const { text, problem } = await read(url);
	if (!text) return console.log(`  Could not read it (${problem})`);
	const html = text.replace(/<!--[\s\S]*?-->|<(script|style|svg|template)\b[\s\S]*?<\/\1>/gi, '');
	const meta = new Map(
		[...html.matchAll(/<meta\s(?:"[^"]*"|'[^']*'|[^>"'])*>/gi)].map(([tag]) => {
			const attribute = (name) => {
				const match = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
				return match?.[1] ?? match?.[2] ?? match?.[3] ?? '';
			};
			return [(attribute('name') || attribute('property')).toLowerCase(), toText(attribute('content'))];
		}),
	);
	const title = toText(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '');
	const description = meta.get('description') || meta.get('og:description') || '';
	const headings = [...html.matchAll(/<h([12])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map(([, , heading]) => toText(heading)).filter(Boolean);
	console.log(`  Title (${title.length}): ${title}`);
	console.log(description ? `  Description (${description.length}): ${description}` : '  No description');
	console.log(`  Headings: ${headings.slice(0, MAX_HEADINGS).join(' | ') || 'none'}`);
}

const [command, ...values] = process.argv.slice(2);
const run = { phrases, pages: page }[command];
if (run && values.length) {
	for (const value of values) await run(value);
} else {
	console.error('Use phrases "<words>" … or pages <address> …');
	process.exitCode = 1;
}
