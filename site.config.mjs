// Purpose  The course's settings, in one place (Jekyll's _config.yml): imported by astro.config.mjs,
//          the components and scripts/. Course content (pages, calendar, staff) is in src/content/.
// Edit     New semester: the title, description and footer; SITE_URL / GITHUB_REPO for a new repository;
//          the page ids and lists below if pages are renamed. Values here are not repeated elsewhere.

export const SITE_TITLE = 'CS 4530, Fall 2026';
export const SITE_DESCRIPTION =
  'Northeastern University CS 4530 "Fundamentals of Software Engineering", Fall 2026. Professors Adeel Bhutta and Mitch Wand.';
export const FOOTER_HTML =
  '&copy; 2026 Adeel Bhutta and Mitch Wand. Released under the <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA</a> license';

// GitHub repository and branch that hold this site. Used for the GitHub link in the header, the
// GitHub Pages address below, and to serve files that are too large to deploy (LARGE_FILE_LIMIT) from GitHub.
export const GITHUB_REPO = 'neu-se/CS4530-Fall-2026-starlight';
export const GITHUB_BRANCH = 'main';

// The site is hosted on GitHub Pages (.github/workflows/build.yml), at https://<owner>.github.io/<repo>/.
// SITE_URL is that origin and BASE_PATH the path the site is served under; both follow GITHUB_REPO, so a
// new repository needs no change here. Used for canonical URLs, the sitemap, every link (markdown,
// components, Canvas) and the links pushed into Canvas: write links in content as site-root paths like
// `/assignments/ip1/` and they work under any base path.
// For a custom domain, set the SITE_URL and BASE_PATH environment variables (in the workflow, as
// repository variables), e.g. SITE_URL=https://cs4530.example.edu and BASE_PATH=/.
const [GITHUB_OWNER, GITHUB_REPO_NAME] = GITHUB_REPO.split('/');
export const SITE_URL = (process.env.SITE_URL || `https://${GITHUB_OWNER.toLowerCase()}.github.io`).replace(/\/$/, '');
export const BASE_PATH = ('/' + (process.env.BASE_PATH || GITHUB_REPO_NAME).replace(/^\/+|\/+$/g, '') + '/').replace(/^\/\/$/, '/');

// Files larger than this are left out of dist/ and served from GitHub instead (scripts/postbuild.mjs), because
// some static hosts refuse files over 25 MiB. Keeps the site deployable on any host.
export const LARGE_FILE_LIMIT = 25 * 1024 * 1024;

// Page whose content is pushed to the Canvas course front page by scripts/canvas-sync.mjs
// (its path under src/content/docs, without the extension). The site's own home page
// (index.mdx) is a landing page built from components, so Canvas gets the written overview.
export const CANVAS_HOME_PAGE = 'overview';

// Links in the row under the home page introduction. They follow the buttons set in index.mdx
// (`hero.actions`); a page already linked there is not repeated.
export const HOME_LINKS = [
  { text: 'Calendar', href: '/calendar/' },
  { text: 'Assignments', href: '/assignments/' },
  { text: 'Modules', href: '/modules/' },
  { text: 'Office hours', href: '/staff/#office-hours' },
];

// Section overview pages whose list of pages is split into groups, in this order. Keys are the overview
// page's id; `pages` are page ids (their path under src/content/docs, without the extension). A page that
// is not listed here goes in a last group, "More", so a new page always shows up.
export const CHILD_PAGE_GROUPS = {
  assignments: [
    { label: 'Individual projects', pages: ['assignments/ip1', 'assignments/ip2', 'assignments/ip3'] },
    {
      label: 'Team project',
      pages: ['assignments/project-overview', 'assignments/project-plan', 'assignments/revised-project-plan', 'assignments/project-deliverable'],
    },
    { label: 'Grading and demos', pages: ['assignments/project-grading', 'assignments/sec-125-demos', 'assignments/sec-12-demos'] },
  ],
};

// The page (by id) that opens with "Join office hours" and "Office hours schedule" buttons, and the
// address the first one goes to.
export const OFFICE_HOURS_PAGE = 'staff';
export const OFFICE_HOURS_URL = 'https://officehours.khoury.northeastern.edu/';

// The course tools, listed below the content of TOOLS_PAGE (a page id: the Tutorials overview).
// `icon` is a file in public/assets/icons/tools/ (real logos; see icons-credits.json there for their sources).
export const TOOLS_PAGE = 'tutorials';
export const TOOLS = [
  { name: 'TypeScript', icon: 'typescript.svg', use: 'Every line of the project, client and server', href: 'https://www.typescriptlang.org/' },
  { name: 'React', icon: 'react.svg', use: 'The GameNite user interface', href: 'https://react.dev/' },
  { name: 'Node.js', icon: 'nodejs.svg', use: 'The server and the build tools', href: 'https://nodejs.org/' },
  { name: 'Vitest', icon: 'vitest.svg', use: 'Unit tests and coverage reports', href: 'https://vitest.dev/' },
  { name: 'Playwright', icon: 'playwright.svg', use: 'End-to-end tests in a real browser', href: 'https://playwright.dev/' },
  { name: 'Git', icon: 'git.svg', use: 'Branches, commits and merges', href: 'https://git-scm.com/' },
  { name: 'GitHub', icon: 'github.svg', use: 'Pull requests, code review and CI', href: 'https://github.com/' },
  { name: 'VS Code', icon: 'visual-studio-code.svg', use: 'The editor the tutorials assume', href: 'https://code.visualstudio.com/' },
];
