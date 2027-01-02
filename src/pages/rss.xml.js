import { getImage } from 'astro:assets';
import { getCollection } from 'astro:content';
import rss from '@astrojs/rss';
import wordpressIds from '../config/wordpress-ids.json';
import { SITE_DESCRIPTION, SITE_TITLE } from '../consts';

// As many posts as WordPress's feed had
const FEED_POSTS = 50;

const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Feed readers show descriptions as HTML, so the post's image can go there, as in
// WordPress's feed. It's the same file as on the post's card
async function getDescription({ heroImage, description }, site) {
	const text = `<p>${escapeHtml(description)}</p>`;
	if (!heroImage) return text;
	const { src } = await getImage({ src: heroImage, width: 720, height: 400 });
	return `<p><img src="${new URL(src, site)}" alt="" style="max-width: 100%"></p>${text}`;
}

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
		customData: '<language>en-US</language>',
		items: await Promise.all(
			posts.map(async (post) => ({
				...post.data,
				description: await getDescription(post.data, context.site),
				pubDate: post.data.pubTime ?? post.data.pubDate,
				link: `/${post.id}/`,
				customData: guid(wordpressIds[post.id]),
			})),
		),
	});
}
