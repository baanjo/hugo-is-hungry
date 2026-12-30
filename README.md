# Hugo is Hungry

Start the local Hugo server.

```bash
hugo server -D --port 1313
```

Open [the recipe collection](http://localhost:1313/hugo-is-hungry/).

## Add a recipe

Run `hugo new content recipes/my-recipe.md` and add the photo at
`assets/images/my-recipe.jpeg` or change the generated image path.
Fill in the title, summary and categories (for example `[Vegan, Pasta]`).
Use a positive number for portions (default 2).

Under `# Zutaten`, use two columns for quantity and ingredient. Use decimal
commas and leave the quantity blank for ingredients such as salt.
Write preparation steps as `- [ ]` checklist items.

Hugo validates recipes during the build. Run `hugo -D` to include drafts.
The accepted categories are listed in
[the validator](themes/recipe-theme/layouts/partials/validate-recipe.html).
Set `draft: false` when the recipe is ready to publish.

## Checks

Run `node --test` for quantity tests and `hugo --minify` for a production build.
GitHub Actions deploys the site to GitHub Pages.
