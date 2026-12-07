# Tuva Eide – portfolio

A plain static website: HTML, CSS and a little JavaScript. No build step.

## Files
- `index.html` – home
- `about.html` – more about me
- `bekk-moller.html`, `relevio.html`, `politiet.html`, `gotta-catch-em-all.html`, `magisk-krets.html`, `gaming-controller.html` – project pages
- `assets/` – images, videos and the bird drawings
- `dc-lite.js` – small script that runs the interactive parts of each page
- `vercel.json` – lets Vercel serve `/about` instead of `/about.html`

## Try it on your computer
Open a terminal in this folder and run:

    python3 -m http.server 8000

Then open http://localhost:8000 in the browser.

## Put it online with GitHub and Vercel
1. Create a new repository on github.com, for example `portfolio`.
2. Upload everything in this folder to it (on github.com: "Add file" → "Upload files", drag the folder contents in, then "Commit changes").
3. Go to vercel.com, log in with GitHub, choose "Add New… → Project" and import the repository.
4. Framework preset: "Other". No build command, output directory: the root. Click "Deploy".
5. You get an address like `portfolio-tuva.vercel.app`. Every time you change a file on GitHub, Vercel updates the site by itself.
6. Own domain (optional): in Vercel, Project → Settings → Domains, add e.g. `tuvaeide.no` and follow the DNS instructions.

## Still to fill in
- LinkedIn link on the home page (search for `[your-profile]` in `index.html`). The CV is `Tuva-Eide-CV.pdf`; replace that file when you update your CV
- Texts in brackets on `gotta-catch-em-all.html` and `gaming-controller.html`
