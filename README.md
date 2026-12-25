# Michele Viscione | Personal Website

Source for [0xbadc0ffe.github.io](https://0xbadc0ffe.github.io/), built as a zero-build static site (HTML, CSS, and vanilla JS) for GitHub Pages.

- **Dark (default) & Light themes** with persistent preference.
- **Interactive Conway's Game of Life (`B3/S23`)** running continuously in the background, where cursor movement spawns living clusters and sparkling gliders alongside periodic spontaneous nucleation.
- **4 main pages**: `Home`, `About` (background, path, and affiliations), `Research` (guiding questions and publications in inverse chronological order), and `Blog`.

## Local Preview

Open `index.html` directly in a browser, or run:

```bash
python3 -m http.server 8000
```

## Updating Content

Profile info, research questions, publications, affiliations, and future blog posts live in [`assets/js/data.js`](assets/js/data.js):

- **Add a paper**: prepend a new entry to `SITE_DATA.publications` so the latest work stays first.
- **Update portrait**: replace `assets/img/profile.webp`.
