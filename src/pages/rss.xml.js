import { getCollection } from 'astro:content';
import rss from '@astrojs/rss';
import wordpressIds from '../config/wordpress-ids.json';
import { SITE_DESCRIPTION, SITE_TITLE } from '../consts';

// As many posts as WordPress's feed had
const FEED_POSTS = 50;

export async function GET(context) {
	const posts = (await getCollection('blog'))
		.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf())
		.slice(0, FEED_POSTS);

	// Feed readers tell posts apart by their guid. Posts from WordPress keep the
	// one they had, so subscribers don't get them all again as new
	const guid = (id) =>
		id && `<guid isPermaLink="false">${new URL(`/?p=${id}`, context.site)}</guid>`;

	return rss({
		title: SITE_TITLE,
		description: SITE_DESCRIPTION,
		site: context.site,
		items: posts.map((post) => ({
			...post.data,
			pubDate: post.data.pubTime ?? post.data.pubDate,
			link: `/${post.id}/`,
			customData: guid(wordpressIds[post.id]),
		})),
	});
}
