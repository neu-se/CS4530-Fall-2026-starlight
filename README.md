# CS4530, Fall 2026: Fundamentals of Software Engineering
This repository contains the source for the website for Northeastern's CS4530, Fall 2026 class. If you are looking to browse the site, you should visit it directly, at [https://cs4530-fall-2026.pages.dev/](https://cs4530-fall-2026.pages.dev/). If you are looking to edit the site, then you have come to the right place!

### Websites for prior versions of this class:
* [Summer 2026](https://neu-se.github.io/CS4530-Summer-2026)
* [Spring 2026](https://neu-se.github.io/CS4530-Spring-2026)
* [Fall 2025](https://neu-se.github.io/CS4530-Fall-2025)
* [Summer 2025](https://neu-se.github.io/CS4530-Summer-2025)
* [Spring 2025](https://neu-se.github.io/CS4530-Spring-2025)
* [Fall 2024](https://neu-se.github.io/CS4530-Fall-2024)
* [Spring 2024](https://neu-se.github.io/CS4530-Spring-2024)
* [Fall 2023](https://neu-se.github.io/CS4530-Fall-2023)
* [Spring 2023](https://neu-se.github.io/CS4530-Spring-2023)
* [Fall 2022](https://neu-se.github.io/CS4530-Fall-2022)
* [Spring 2022](https://neu-se.github.io/CS4530-Spring-2022)
* [Fall 2021](https://pages.github.ccs.neu.edu/CS4530-Fall2021/CourseWebSite/)
* [Spring 2021](https://neu-se.github.io/CS4530-CS5500-Spring-2021/) (see also [public website repo](https://github.com/neu-se/CS4530-CS5500-Spring-2021/))
* [Fall 2020](https://pages.github.ccs.neu.edu/CS5500-CourseMaterials/CS4530-CS5500-Fall2020/)

### License
All materials in this repository (the lectures, assignments, and also the site itself) are released under the [Creative Commons Attribution-ShareAlike 4.0 License](https://creativecommons.org/licenses/by-sa/4.0/). Please feel free to reuse or remix these materials in your class. If you do, we'd love to hear your thoughts.

### About this site
This website is built using [Astro Starlight](https://starlight.astro.build), a static website generator that takes Markdown files as input and outputs a nicely structured website according to some template. The Starlight template is used unmodified, as a pinned npm dependency; the course-specific pieces sit on top of it:

* `src/content/docs/` - every page of the site, as Markdown (`.md`) or MDX (`.mdx`). The URL of a page is its path in this folder. Pages pick a layout with `page_layout:` in their front matter (`page`, `module`, `assignment` or `schedule`), and are ordered in the sidebar with `sidebar: order:`.
* `src/content/staff/` and `src/content/announcements/` - one Markdown file per staff member and per announcement.
* `src/layouts/` - the layouts; `src/components/partials/` - reusable pieces used from MDX pages (e.g. `<Lessons />` on module pages).
* `public/` - files served as-is, such as `Slides/`, `Examples/` and `assets/`.
* `site.config.mjs` - the course title, site URL, base path and GitHub repository.

Write links between pages as site-root paths (e.g. `[IP1](/assignments/ip1/)`); they are resolved against the configured base path when the site is built.

### Local development environment

You will need to have Node.js 24 installed (the exact version is in `.nvmrc`; with [nvm](https://github.com/nvm-sh/nvm), run `nvm use`).

The local development environment for [Astro](https://astro.build) will allow you to run a live-updating local server that lets you preview what the website will look like when it is deployed. As you make changes to the website (in the markdown files), the development server will automatically update the site that it is serving. View the [Starlight documentation](https://starlight.astro.build/getting-started/) for more information.

1. Install the dependencies. `npm ci` installs exactly the versions recorded in `package-lock.json`.
```bash
$ npm ci
```
1. Start your local development server.
```bash
$ npm run dev
```
1. Point your web browser to [http://localhost:4321](http://localhost:4321)
1. Your web browser reloads automatically after you make a change.

### Canvas Sync
The GitHub Actions build system for this site is configured to automatically push content into Canvas when changes are pushed to the main branch of this repository. Specifically, it will push the assignments, lectures, and the home page material into Canvas, overwriting any changes made to those assignments, modules, or home page content in Canvas.

The Canvas sync plugin benefits from some metadata on assignments (e.g. due date) and lectures (e.g. list of lessons and curricular materials). Hence, the assignments and lectures in this site include a few extra front-matter definitions at the top of each page.

To use this on a new repository, configure the GitHub secrets `CANVAS_BASE_URL`, `CANVAS_COURSE_ID` and `CANVAS_TOKEN`. The sync is the script `scripts/canvas-sync.mjs`, which runs after the site is built (`npm run canvas-sync`); it pushes pages with `page_layout: assignment` (and a `due_date`) as assignments and pages with `page_layout: module` (and `lessons`) as modules. Ideally, after this course offering is complete, the script should be extracted to its own module for better reusability. See the GitHub Actions configuration in this repo (`.github/workflows/deploy.yml`).

### Automatic website previews
This repository is built by GitHub Actions and deployed to [Cloudflare Pages](https://pages.cloudflare.com), which hosts both the production site (the `main` branch) and previews. Each pull request is automatically deployed to a publicly-accessible web address, allowing for an easy preview/review of what the site will look like given some change. The easiest way to use this workflow is to create a pull request: the build will add a comment on the pull request with a link to the current deploy preview of the site as it is in that pull request. As you push more commits to the pull request, the preview will continue to update. Alternatively, you can log into the Cloudflare dashboard (Workers & Pages) and view the complete deployment history, with direct links to all deploy previews.

To set this up on a new repository:
1. Create the Cloudflare Pages project once (the name is the `CLOUDFLARE_PROJECT_NAME` repository variable, default `cs4530-fall-2026`):
```bash
$ npx wrangler pages project create cs4530-fall-2026 --production-branch=main
```
1. Configure the GitHub secrets `CLOUDFLARE_API_TOKEN` (an API token with the *Cloudflare Pages: Edit* permission) and `CLOUDFLARE_ACCOUNT_ID`.
1. Optionally, set the repository variables `SITE_URL` (e.g. once a custom domain is attached) and `BASE_PATH` (to serve the site under a sub-path, e.g. `/CS4530-Fall-2026/`).

Cloudflare Pages does not accept files larger than 25 MiB. Larger files in `public/` (such as some slide decks) are served from GitHub instead; the build handles this automatically.
