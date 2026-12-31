import wordpressIds from '../config/wordpress-ids.json';

// Post addresses by WordPress ID. The home page loads this only for WordPress's
// short links, /?p=<id>
export function GET() {
	const paths = Object.entries(wordpressIds).map(([path, id]) => [id, `/${path}/`]);
	return new Response(JSON.stringify(Object.fromEntries(paths)));
}
