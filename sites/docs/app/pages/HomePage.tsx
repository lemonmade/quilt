import {useState} from 'preact/hooks';

import {LATEST, PACKAGES} from '../shared/content.ts';
import {SNIPPETS_KEY, snippetsLoader, useModule} from '../shared/modules.ts';
import {Head} from '../components/Head.tsx';
import {Icon} from '../components/Icon.tsx';
import {CopyCommand} from '../components/CopyCommand.tsx';
import {QuiltBlock, Quilt, type Fabric} from '../components/QuiltBlock.tsx';
import {StabilityBadge} from '../components/StabilityBadge.tsx';

const FEATURES: {
  title: string;
  body: string;
  href: string;
  pattern: string;
  colors: Fabric[];
}[] = [
  {
    title: 'Routing',
    body: 'Component-first routes with data loading, redirects, and scroll restoration built in.',
    href: '/docs/features/routing',
    pattern: 'pinwheel',
    colors: ['cream', 'rose', 'lavender'],
  },
  {
    title: 'Async data',
    body: 'Load data and code lazily, server-render it, and resume in the browser without a waterfall.',
    href: '/docs/features/async',
    pattern: 'flying-geese',
    colors: ['cream', 'sky', 'mint'],
  },
  {
    title: 'HTML & HTTP',
    body: 'Set the title, meta tags, headers, cookies, and status code from the components that care.',
    href: '/docs/features/html',
    pattern: 'diamond',
    colors: ['cream', 'butter', 'peach', 'rose'],
  },
  {
    title: 'Server rendering',
    body: 'Stream fully-rendered HTML from any runtime that speaks Request and Response, with one function call.',
    href: '/docs/features/server-rendering',
    pattern: 'log-cabin',
    colors: ['cream', 'lavender', 'mint', 'butter'],
  },
  {
    title: 'Localization',
    body: 'Locale-aware formatting and translations, negotiated from the request on the server.',
    href: '/docs/features/localization',
    pattern: 'star',
    colors: ['cream', 'peach', 'lilac', 'butter'],
  },
  {
    title: 'Static rendering',
    body: 'Pre-render every route to plain HTML files at build time, and host them anywhere.',
    href: '/docs/features/static-rendering',
    pattern: 'hourglass',
    colors: ['cream', 'mint', 'sky'],
  },
  {
    title: 'Web workers',
    body: 'Turn any module into a worker and call it like a regular async function.',
    href: '/docs/features/workers',
    pattern: 'four-patch',
    colors: ['cream', 'lilac', 'sage'],
  },
  {
    title: 'Performance',
    body: 'Measure every navigation and page load from your components, and send the numbers wherever you like.',
    href: '/docs/features/performance',
    pattern: 'nine-patch',
    colors: ['cream', 'rose', 'butter'],
  },
];

const PILLARS: {
  title: string;
  body: string;
  pattern: string;
  colors: Fabric[];
}[] = [
  {
    title: 'Fast',
    body: 'Server-rendered HTML first, then a quick hydrate. Code and data load in parallel, so pages never wait on a waterfall.',
    pattern: 'flying-geese',
    colors: ['cream', 'rose', 'peach'],
  },
  {
    title: 'Small',
    body: 'Built on Preact and tree-shaken hard. A full-featured app, framework included, ships about 20 KB to the browser.',
    pattern: 'nine-patch',
    colors: ['cream', 'mint', 'sky'],
  },
  {
    title: 'Focused',
    body: 'A handful of components that do one job each. Use the ones you need, and leave the rest of your stack up to you.',
    pattern: 'pinwheel',
    colors: ['cream', 'lavender', 'butter'],
  },
];

const PROJECTS = [
  {
    title: 'Apps',
    body: 'Server-rendered Preact apps with a fast dev server, and production builds tuned for every browser you support.',
    href: '/docs/projects/apps',
    command: 'pnpm create @quilted app',
    pattern: 'pinwheel',
    colors: ['cream', 'peach', 'rose'] as Fabric[],
  },
  {
    title: 'Packages',
    body: 'Libraries that publish modern ESM, type declarations, and source — the way Quilt builds itself.',
    href: '/docs/projects/packages',
    command: 'pnpm create @quilted package',
    pattern: 'log-cabin',
    colors: ['cream', 'mint', 'sky', 'butter'] as Fabric[],
  },
  {
    title: 'Services',
    body: 'Small backend HTTP services, built from standard Request and Response objects and deployable to any runtime.',
    href: '/docs/projects/services',
    command: 'pnpm create @quilted server',
    pattern: 'star',
    colors: ['cream', 'lavender', 'lilac', 'peach'] as Fabric[],
  },
];

export function HomePage() {
  const snippets = useModule(SNIPPETS_KEY, snippetsLoader);
  const [activeSnippet, setActiveSnippet] = useState(0);

  const stable = PACKAGES.filter((pkg) => pkg.stability === 'stable').length;
  const pre = PACKAGES.filter((pkg) => pkg.stability === 'pre-1.0').length;

  return (
    <div class="Home">
      <Head />

      <section class="Hero">
        <div class="Hero-copy">
          <p class="Hero-eyebrow">
            <span class="Hero-tag">v{LATEST.label}</span>
            Preact · TypeScript
          </p>
          <h1 class="Hero-title">
            Stitch together <em>fast</em>, little web&nbsp;apps.
          </h1>
          <p class="Hero-lede">
            Quilt is a small, focused framework for building apps, packages, and
            services with Preact and TypeScript. Every feature is its own patch,
            so you only ship the squares you use.
          </p>
          <div class="Hero-actions">
            <a class="Button Button--large" href="/docs/getting-started">
              Get started <Icon name="arrowRight" size={16} />
            </a>
            <a class="Button Button--large Button--ghost" href="/packages">
              Browse packages
            </a>
          </div>
          <CopyCommand command="pnpm create @quilted" class="Hero-command" />
        </div>
        <div class="Hero-art">
          <div class="Hero-quiltWrap">
            <Quilt columns={5} rows={5} seed="hero" class="Hero-quilt" />
            <svg class="Hero-thread" viewBox="0 0 200 120" aria-hidden="true">
              <path
                d="M8 100 C 50 20, 90 140, 130 60 S 190 30, 196 8"
                fill="none"
                stroke="var(--thread)"
                stroke-width="2.5"
                stroke-dasharray="7 6"
                stroke-linecap="round"
              />
            </svg>
            <svg class="Hero-needle" viewBox="0 0 60 60" aria-hidden="true">
              <path
                d="M6 54 L52 8"
                stroke="var(--needle)"
                stroke-width="4"
                stroke-linecap="round"
              />
              <ellipse
                cx="48"
                cy="12"
                rx="3.4"
                ry="1.4"
                transform="rotate(-45 48 12)"
                fill="var(--surface)"
              />
            </svg>
          </div>
        </div>
      </section>

      <section class="Section" aria-label="Why Quilt">
        <div class="Pillars">
          {PILLARS.map((pillar) => (
            <article class="Pillar Patch" key={pillar.title}>
              <QuiltBlock
                pattern={pillar.pattern}
                colors={pillar.colors}
                size={56}
                dots
              />
              <h3>{pillar.title}</h3>
              <p>{pillar.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section class="Section">
        <header class="Section-header">
          <p class="Eyebrow">What’s in the sewing box</p>
          <h2>Every patch, ready to piece together</h2>
          <p>
            Turn features on by rendering a component — not by flipping a config
            flag. Everything is tree-shaken away when you don’t use it.
          </p>
        </header>
        <div class="FeatureGrid">
          {FEATURES.map((feature) => (
            <a
              class="FeatureCard Patch"
              href={feature.href}
              key={feature.title}
            >
              <QuiltBlock
                pattern={feature.pattern}
                colors={feature.colors}
                size={52}
                dots
                class="FeatureCard-block"
              />
              <h3>{feature.title}</h3>
              <p>{feature.body}</p>
            </a>
          ))}
        </div>
      </section>

      <section class="Section CodeShowcase">
        <div class="CodeShowcase-copy">
          <p class="Eyebrow">Three files, one app</p>
          <h2>A whole app, server and browser, in a few lines</h2>
          <p>
            Your app is a Preact component. The server renders it from a
            standard <code>Request</code>; the browser hydrates it. Quilt fills
            in the seams — asset manifests, serialization, the document head,
            response headers — and nothing more.
          </p>
          <p>This site is built exactly this way.</p>
          <a class="TextLink" href="/docs/features/server-rendering">
            How server rendering works <Icon name="arrowRight" size={14} />
          </a>
        </div>
        <div class="CodeShowcase-code">
          <div class="CodeTabs" role="tablist" aria-label="Example files">
            {snippets.map((snippet, index) => (
              <button
                type="button"
                role="tab"
                key={snippet.file}
                aria-selected={index === activeSnippet}
                onClick={() => setActiveSnippet(index)}
              >
                {snippet.file}
              </button>
            ))}
          </div>
          {snippets.map((snippet, index) => (
            <div
              key={snippet.file}
              class="Prose CodeShowcase-panel"
              hidden={index !== activeSnippet}
              dangerouslySetInnerHTML={{__html: snippet.html}}
            />
          ))}
        </div>
      </section>

      <section class="Section">
        <header class="Section-header">
          <p class="Eyebrow">Three kinds of project</p>
          <h2>Apps, packages, and services — side by side</h2>
          <p>
            Keep them in one workspace or many. Each gets sensible build, test,
            and type-check defaults the moment it’s created.
          </p>
        </header>
        <div class="ProjectGrid">
          {PROJECTS.map((project) => (
            <article class="ProjectCard Patch" key={project.title}>
              <QuiltBlock
                pattern={project.pattern}
                colors={project.colors}
                size={64}
                dots
              />
              <h3>
                <a href={project.href}>{project.title}</a>
              </h3>
              <p>{project.body}</p>
              <code class="ProjectCard-command">{project.command}</code>
            </article>
          ))}
        </div>
      </section>

      <section class="Section PackagesTeaser Patch">
        <div>
          <p class="Eyebrow">{PACKAGES.length} packages</p>
          <h2>Take the whole quilt, or just a square</h2>
          <p>
            <code>@quilted/quilt</code> bundles everything; each piece is also
            its own package. Badges tell you how settled each API is.
          </p>
          <div class="PackagesTeaser-legend">
            <span>
              <StabilityBadge stability="stable" /> {stable} packages at 1.0+
            </span>
            <span>
              <StabilityBadge stability="pre-1.0" /> {pre} still settling
            </span>
          </div>
          <a class="Button" href="/packages">
            Explore packages <Icon name="arrowRight" size={16} />
          </a>
        </div>
        <Quilt
          columns={6}
          rows={3}
          seed="teaser"
          class="PackagesTeaser-quilt"
        />
      </section>
    </div>
  );
}
