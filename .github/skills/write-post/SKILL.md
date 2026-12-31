---
name: write-post
description: 'Turn a draft or notes into a published post on the Wisdom Geek blog, or update an existing post. Use when: writing, improving, publishing or updating a blog post; researching or writing a title or search description (meta description, SEO); making a post image. Covers web research, the voice of the blog, frontmatter, images, checks and the pull request.'
argument-hint: 'Paste your draft, or give the path to it'
---

# Write a post

A post is a Markdown file at `src/content/<category path>/<slug>/index.md`, with its images next to it. The folder is its address.

Two scripts do what has to be exact. Let them write the metadata. Run them from the root of the repository, as `node .github/skills/write-post/scripts/<command>`:

| Command | What it does |
| --- | --- |
| `research.mjs phrases "<words>" …` | Shows what Google and Bing suggest to people typing these words |
| `research.mjs pages <address> …` | Shows the title, description and headings of pages, or the top answers on Stack Overflow |
| `post.mjs topics` | Lists the categories and tags |
| `post.mjs list [<category>]` | Lists the newest posts |
| `post.mjs new …` | Creates a post, see [step 4](#4-write) |
| `post.mjs set <post> …` | Changes its `--title`, `--seo-title`, `--description` or `--tags` |
| `post.mjs image <post>` | Draws the branded image again, or uses a picture with `--image picture.jpg` |
| `post.mjs date <post>` | Sets the publish date and time to now. If the post is already live, only its update date |
| `post.mjs check <post>` | Checks the text, metadata, images and links |
| `post.mjs screenshots <post>` | Builds the site, and takes pictures of the post on desktop and phone |

`<post>` is the address, such as `/development/my-post/`. With `--dry-run`, `new` and `set` change nothing: they only show the address, the lengths and any problems.

## 1. Read the draft

- It is Saransh's post. Keep his stories, opinions and wording wherever they work; fix mistakes, put things in a better order, and cut repetition.
- Never make up experiences, opinions, results, numbers or quotes, and ask him for what is missing. The "I" in a post is Saransh: don't use it for what only you tried or think.
- If there's only a topic and no draft, first ask why he needed it, what he tried, and what he thinks of it.
- Search `src/content` for the topic. If a post already covers it, suggest [updating that one](#update-a-post) instead.
- Note related posts to link to, and read them. Tell him about any that are wrong or out of date. Fixing those is a pull request of its own.
- Read two or three recent posts in the same category to hear the voice. Where they break the rules below, follow the rules.

## 2. Research

Search the web and open the pages. Don't rely on memory, even for things you're sure of.

**Facts.** Check every command, API, version and claim against the official documentation or release notes. Also try what the post tells people to do: once, on the current version, in a temporary folder outside the repository. For older versions, the release notes are enough. Keep the links a reader would want.

**What people search for.** This decides the title and the search description.

1. Run `phrases` with the topic in the two or three ways a reader would put it. For an error, use the exact message, and also just its main part.
2. Search the web for the best suggestions, and run `pages` on the top results. Open the ones it can't read yourself. Note the words they share, what they promise, and what they leave out or get wrong.
3. Choose the one phrase this post should be found for. People have to type it, and the post has to really answer it.

Keep a list of the phrase, your sources and whatever you couldn't confirm. The pull request needs it.

## 3. Check with Saransh

Stop here, once, and show him:

- The outline, and what you changed, corrected or left out from the draft.
- Two or three titles, each with the address it gives the post. Changing the address later takes a redirect.
- The search description with its length, and one line on why: the phrase people search for, and what this post offers that the top results don't.
- The category and tags. Prefer tags other posts have, and the most used of similar ones.
- The image: his picture, or the branded one.
- Anything you couldn't confirm.
- Your questions, numbered, with one thing in each.

Run `new` with `--dry-run` for each title first, to get the addresses and lengths.

Wait for his answer before you go on. If something he approved turns out to be wrong later, correct it and tell him at the end.

### Title

- Says what the reader gets, in the words they search for. For an error, keep the exact message.
- Up to 46 characters: the site adds " - Wisdom Geek", and Google cuts titles at about 60. A longer one also needs `--seo-title`, the page title without the site's name, up to 60 characters. The two can be the same.

### Search description

- 110 to 160 characters, in one or two full sentences. Put the important part in the first 120; phones show less.
- Gives the actual answer: the command, the setting, the reason. Uses the search phrase, in natural words.
- True to the post, not its opening line, and not copied from another site.

| | Example |
| --- | --- |
| Good | Run git reset --soft HEAD~1 to undo the last git commit and keep its changes staged. If you have already pushed it, use git revert HEAD instead. |
| Bad | I was working on a project the other day and committed a file that I did not want to. In this post, we will see how we can undo commits in git. |

Google sometimes shows other text from the page instead. That's normal.

## 4. Write

Create the post:

```sh
node .github/skills/write-post/scripts/post.mjs new --title "How to undo the last git commit" --description "…" --category development --tags "git"
```

- In PowerShell, put texts in single quotes and double the apostrophes in them. Curly quotes end a text in double quotes.
- The first `--category` is the main one and part of the address. Repeat the option for more.
- `--image picture.jpg` uses his picture. Without it, a branded one is made. The page prints the title on top of the image, so a picture shouldn't contain it; the branded one comes with a second version for link previews that does.

Then write the post below the frontmatter.

### Voice

- Opens with why he needed it, in a sentence or two, and gets to the answer. No "In this post, we will".
- "I" for his story and opinions, "we" for the steps: "To do so, we can run the following command".
- Short. Most recent posts have 150 to 400 words. Go longer only when the topic needs it.
- Plain words and short paragraphs, with a dry aside now and then. No hype and no emoji.
- One sentence leads into each code block. After it comes what is worth knowing: a flag, a catch, another system.
- Headings only for real sections, such as Mac, Windows and Linux. No "Introduction" or "Conclusion".
- Ends when it's done, in a sentence or two. The site has no comments, so don't ask for any; if it fits, invite questions through the `[contact page](/contact/)`.
- Sounds like a person. Avoid stock phrases ("delve into", "seamless", "game-changer", "it's worth noting"), groups of three for effect, and lists where a sentence would do.

### Format

| What | How |
| --- | --- |
| Headings | `##`, then `###`. The title is the only level 1 heading |
| Code | A fenced block with its language, such as `bash`, `javascript`, `typescript` or `python`. For Windows, `powershell` or `bat`. If none fits, `text` |
| Something to fill in | `npm install <package name>` |
| Link to a post here | `[text](/development/my-post/)`: no domain, and a slash at the end |
| Link to another site | The official source where there is one. The text says where it leads, not "here" |
| Paid or affiliate link | `<a href="…" rel="sponsored nofollow">text</a>` |
| Picture | `![what it shows](./name.png)`, saved next to `index.md` |
| Picture with a caption | `<figure>`, blank line, the picture, blank line, `<figcaption>text</figcaption>`, `</figure>` |
| YouTube video | `<iframe src="https://www.youtube.com/embed/<id>" title="<video title>" width="740" height="416" allowfullscreen></iframe>` |

## 5. Check

1. Read the post as someone who searched for that phrase. Is the answer there, and near the top?
2. Run `date`, then `check`. Fix every error, and look into every warning.
3. Run `screenshots`, and look at every picture it saves.

## 6. Publish

1. On a branch named `post/<slug>`, commit the post's folder and open a pull request. Describe the post in a line, and list the search phrase, the sources, and anything unconfirmed.
2. Give Saransh the link. Tell him what differs from what he approved, which facts and opinions are yours and not his, and what he should still check.

Merging the pull request publishes the post. If that takes more than a day, run `date` again first.

## Update a post

The steps are the same, with these differences:

- Run `check` first. It also finds old problems in posts from WordPress, so that you can suggest fixing them in step 3.
- Do the research even if only the search description changes. If it shows that the post is wrong or out of date, suggest fixing that too.
- In step 3, show the new wording of everything you would change, instead of an outline.
- Use `set` for the title, description and tags. A new title doesn't change the address. If a post has to move, add its old address to `public/_redirects`.
- Run `date` only for changes readers would care about, not for a typo or a new search description.
