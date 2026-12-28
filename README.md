# Pages of Thought

A quiet literary home for poems, articles, overthinkings, notes, and vision boards. This is a build-free static site: add a page to `posts.js`, commit it, and GitHub Pages will publish it automatically after the one-time setup below.

## Add a page

Edit `posts.js` and add an object to the `window.thoughtPages` array:

```js
{
  title: "The name of your page",
  category: "poem", // poem, article, overthinking, vision-board, or note
  date: "2026-12-28",
  excerpt: "A short line shown before someone opens the page.",
  content: [
    "A paragraph of your writing.",
    "A second paragraph. Keep each paragraph as a separate string."
  ]
}
```

Separate page objects with commas. For a vision board, add an `images` array; use paths to images committed to this repository (for example `images/sunlit-room.jpg`) or direct image URLs:

```js
images: [
  { src: "images/sunlit-room.jpg", alt: "A bright room with plants", caption: "A slower kind of morning" }
]
```

Place your image files in the repository (make an `images` folder if needed). Keep `alt` text descriptive. The page text is plain text, so HTML in a writing entry is not rendered.

## Publish

1. In the repository, open **Settings → Pages** and set the build and deployment source to **GitHub Actions**. This one-time setting must be enabled by an account with repository admin access.
2. Open **Actions → Deploy Pages** and run the workflow on `main` for the first deployment.
3. For each new page, edit `posts.js` (or edit it locally), then commit the change to `main`. The workflow deploys each update automatically.

The first deployment may take a few minutes. The site address will be `https://dineshborude.github.io/pages-of-thought/`.
