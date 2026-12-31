// Opens pages in a headless Edge or Chrome and takes pictures of them, through
// the browser's own DevTools protocol
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

const BROWSERS = [
	process.env.BROWSER_PATH,
	'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
	'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
	'C:/Program Files/Google/Chrome/Application/chrome.exe',
	'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
	'/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
	'/usr/bin/google-chrome',
	'/usr/bin/microsoft-edge',
	'/usr/bin/chromium',
	'/usr/bin/chromium-browser',
];
const TIMEOUT = 60_000;

export const findBrowser = () => BROWSERS.find((file) => file && fs.existsSync(file));

// Calls `use` with a page, and closes the browser afterwards
export async function withPage(use) {
	const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'write-post-'));
	const browser = spawn(
		findBrowser(),
		[
			'--headless=new',
			'--remote-debugging-port=0',
			`--user-data-dir=${temp}`,
			'--no-first-run',
			'--disable-gpu',
			'--hide-scrollbars',
		],
		// Its other temporary files go there too, so nothing is left behind
		{ stdio: 'ignore', env: { ...process.env, TEMP: temp, TMP: temp, TMPDIR: temp } },
	);
	const closed = once(browser, 'exit');
	const timer = setTimeout(() => browser.kill(), TIMEOUT);
	try {
		return await use(await connect(path.join(temp, 'DevToolsActivePort'), closed));
	} finally {
		clearTimeout(timer);
		browser.kill();
		await closed;
		fs.rmSync(temp, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
	}
}

async function connect(portFile, closed) {
	const failed = closed.then(() => {
		throw new Error('The browser closed too early');
	});
	failed.catch(() => {});

	// The browser writes its address here once it's ready
	let address = [];
	while (address.length < 2) {
		await Promise.race([wait(50), failed]);
		if (fs.existsSync(portFile)) address = fs.readFileSync(portFile, 'utf8').trim().split('\n');
	}
	const socket = new WebSocket(`ws://127.0.0.1:${address[0]}${address[1]}`);
	await Promise.race([once(socket, 'open'), failed]);

	const answers = new Map();
	let loaded;
	socket.addEventListener('message', ({ data }) => {
		const { id, method, result, error } = JSON.parse(data);
		if (method === 'Page.loadEventFired') loaded?.();
		if (!answers.has(id)) return;
		const { resolve, reject } = answers.get(id);
		answers.delete(id);
		if (error) reject(new Error(error.message));
		else resolve(result);
	});
	let lastId = 0;
	let sessionId;
	const send = (method, params) => {
		const id = ++lastId;
		const answer = new Promise((resolve, reject) => answers.set(id, { resolve, reject }));
		socket.send(JSON.stringify({ id, method, params, sessionId }));
		return Promise.race([answer, failed]);
	};
	const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
	({ sessionId } = await send('Target.attachToTarget', { targetId, flatten: true }));
	await send('Page.enable');

	const run = async (code) => {
		const { result, exceptionDetails } = await send('Runtime.evaluate', {
			expression: `(async () => { ${code} })()`,
			awaitPromise: true,
			returnByValue: true,
		});
		if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
		return result.value;
	};
	return {
		// Resolves when everything is there, including images further down
		async open(url, width, height) {
			await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 700 });
			const load = new Promise((resolve) => (loaded = resolve));
			await send('Page.navigate', { url });
			await Promise.race([load, failed]);
			await run(`
				for (const image of document.images) image.loading = 'eager';
				await Promise.all([...document.images].map((image) => image.decode().catch(() => {})));
				await document.fonts.ready;
			`);
		},
		run,
		// A PNG of this part of the page
		async picture({ top = 0, width, height }) {
			const clip = { x: 0, y: top, width, height, scale: 1 };
			const { data } = await send('Page.captureScreenshot', { format: 'png', clip, captureBeyondViewport: true });
			return Buffer.from(data, 'base64');
		},
	};
}
