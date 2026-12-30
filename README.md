# Hugo is Hungry

Start the local Hugo server.

```bash
hugo server -D --port 1313 --enableGitInfo
```

Open [the recipe collection](http://localhost:1313/hugo-is-hungry/).

To add a recipe, copy an existing file in `content/recipes/` and place its photo
in `assets/images/`. Set `image` to `images/filename.jpeg` and `portions` if
different from 2. Use decimal commas in the first ingredient column.

Run `node --test` for quantity tests and `hugo --minify` for a production build.
GitHub Actions deploys the site to GitHub Pages.
