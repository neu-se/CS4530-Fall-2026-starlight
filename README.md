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
This website is built with [Astro Starlight](https://starlight.astro.build), a static site generator that turns Markdown into a documentation-style website. Starlight is used unmodified, as a pinned npm dependency; the course-specific pieces sit on top of it, and each of those files opens with a short header (`Purpose`, `Used by`, `Data`, `Edit`) saying what it does and where its data comes from.

#### Where things live
| Path | What it is |
|---|---|
| `src/content/docs/` | Every page, as Markdown (`.md`) or MDX (`.mdx`). The URL is the path in this folder. Front matter picks a layout (`page_layout: assignment \| schedule \| module`), the sidebar position (`sidebar: order:`), and the section a page is listed under (`parent:`). |
| `src/content/docs/calendar/index.md` | The term's data: `calendar.dates` (first Monday, number of weeks), `calendar.deadlines` and `calendar.items`. The home page, section calendars and deadline lists all read it. |
| `src/content/docs/calendar/s*.md` | One page per lecture section: `instructor`, `location`, `dates` and the section's `weeks`. |
| `src/content/staff/`, `src/content/announcements/` | One Markdown file per staff member and per announcement. |
| `src/content.config.ts` | The front matter every page may use (a build fails on anything else). |
| `site.config.mjs` | The course's settings: title, URL, base path, repository, home page links, child page groups, office hours, course tools. |
| `astro.config.mjs` | Starlight configuration: sidebar, component overrides, route middleware, stylesheet. |
| `src/components/overrides/` | The three Starlight components the site replaces: `Hero` (home page header), `MarkdownContent` (picks the layout), `Footer`. Each wraps or replaces one Starlight component. |
| `src/layouts/` | Page layouts: `PageLayout` (default), `AssignmentLayout` (due-date banner), `ScheduleLayout` (section calendar). |
| `src/components/partials/` | Pieces used from MDX pages and layouts (`<Lessons />`, `<StaffList />`, `<SectionsTable />`, ...). |
| `src/components/home/` | Pieces used only by the home page (`<HomeSection>`, `<ModuleList />`, `<TermTimeline />`). |
| `src/lib/` | Shared helpers: course data (`course.ts`), dates in Eastern time (`dates.mjs`), URLs and the base path (`files.mjs`). |
| `src/routeData.ts` | Starlight route middleware: hides one-item "On this page" lists and previous/next links on overview pages. |
| `src/styles/custom.css` | The site's look: Starlight variables, course tokens, and styles for Markdown and Starlight markup. |
| `scripts/` | `postbuild.mjs` (prepares `dist/` for Cloudflare) and `canvas-sync.mjs` (pushes pages to Canvas). |
| `public/` | Files served as-is: `Slides/`, `Examples/`, `assets/`. |

#### The home page
The home page (`src/content/docs/index.mdx`) is a landing page built from components. Its wording is in `index.mdx`; everything else is read from content that already exists, so a new semester edits that content, not the components:

| On the home page | Comes from |
|---|---|
| Title, introduction and buttons | `hero:` front matter in `index.mdx` |
| Links after the buttons | `HOME_LINKS` in `site.config.mjs` |
| Term and current week, instructors, number of sections | `SITE_TITLE`, `calendar.dates` in `calendar/index.md`, `src/content/staff/` (role `Instructor`), `calendar/s*.md` |
| Latest announcement | `src/content/announcements/` |
| Upcoming deadlines and the project deadline timeline | `calendar.deadlines` and `calendar.items` in `calendar/index.md` |
| Lecture sections table | `instructor`, `location` and `dates` of `calendar/s*.md` |
| Lecture materials | the titles of `modules/*.mdx` |
| Course resources | `src/components/partials/QuickLinks.astro` |

To add a section, wrap content in `<HomeSection id="..." title="..." lead="...">` in `index.mdx`. The written course description is `overview.mdx` ("Course overview" in the sidebar); that page, not the home page, is what the Canvas sync pushes to the Canvas front page (`CANVAS_HOME_PAGE`).

#### Look and feel
All styling is in `src/styles/custom.css` and in each component's `<style>` block. Colours, type sizes, corner radii and spacing are CSS variables: Starlight's own (`--sl-color-*`, `--sl-text-*`) and the course tokens at the top of `custom.css` (`--nu-red`, `--cs-radius`, `--cs-radius-sm`, `--cs-radius-xs`, `--cs-space-section`, ...). Text uses the reader's system fonts.

Write links between pages as site-root paths (e.g. `[IP1](/assignments/ip1/)`); they are resolved against the configured base path when the site is built.

#### Working on the site (people and AI agents)
* **Course content belongs to the instructors.** Pages, announcements, assignments, modules, the calendar and staff files are edited by the course staff. Changes to the site's code should not reword them; if a code change needs a content change, say so rather than making it.
* **Data first.** Before adding a value to a component, check whether it already exists in content or in `site.config.mjs`, and read it from there. Each file's header names its data source.
* **Stay on Starlight's extension points.** Configuration, CSS variables, the three component overrides, `routeMiddleware`, and content collections. Do not edit or copy files from `node_modules/@astrojs/starlight`.
* **Keep it lean.** Add a component, option or style only for something the current site shows; remove what nothing uses. Use tokens, not literal colours or sizes.
* **Check a change** with `npm run build` (it must finish without errors), then look at the affected pages with `npm run preview` at phone (390px) and desktop widths, in light and dark mode.
* **Publishing:** pushing to `main` deploys the production site and runs the Canvas sync, which overwrites the synced assignments, modules and front page in Canvas. Use a pull request (it gets a preview link) for anything that needs review.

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
