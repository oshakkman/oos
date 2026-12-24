# OOS: Order of Systems, website

The pages are ready-made files, so there is no build step. Netlify serves this folder as it is.

- **Settings:** `config.js`. `FORM_TO` is where form messages go: use an OOS address, or the private code FormSubmit gives you, never a personal email. Empty means the form says sending is off.
- **Home page:** `index.html`. The 3D pieces are made by `_src/3d`, the clip by `_src/film/v4`.
- **Short links:** `/n/05`, `/start` and similar lead to the home page (see `netlify.toml`).
- **Address:** pages name `orderofsystems.netlify.app` in their sharing tags. If the address changes, replace it everywhere.
- **Free files:** `/files/kit`, made from the words in `_src/kit.py`. Run `python3 _src/kit_build.py`, then `node _src/kit_pdf.js`, then `python3 _src/kit_build.py zip`. The Instagram campaign links to these names, so keep them. It also uses the sections `#start`, `#capabilities`, `#story` and `#portfolio`.
