import {packageLoader} from 'quilt-docs:loaders';

import {GITHUB, STABILITY, packageBySlug} from '../shared/content.ts';
import {packageKey, useModule} from '../shared/modules.ts';
import {Article} from '../components/Article.tsx';
import {Head} from '../components/Head.tsx';
import {Icon} from '../components/Icon.tsx';
import {InstallTabs} from '../components/CopyCommand.tsx';
import {QuiltBlock, blockFor} from '../components/QuiltBlock.tsx';
import {StabilityBadge} from '../components/StabilityBadge.tsx';
import {formatDate} from '../shared/format.ts';
import {NotFoundPage} from './NotFoundPage.tsx';

export function PackagePage({slug}: {slug: string}) {
  const pkg = packageBySlug(slug);
  const loader = packageLoader(slug);
  if (pkg == null || loader == null) return <NotFoundPage />;

  const content = useModule(packageKey(slug), loader);
  const block = blockFor(pkg.name);
  const stability = STABILITY[pkg.stability];

  return (
    <div class="PackagePage" key={slug}>
      <Head title={pkg.name} description={pkg.description} />
      <nav class="Breadcrumbs" aria-label="Breadcrumb">
        <a href="/packages">Packages</a>
        <span aria-hidden="true">/</span>
        <span>{pkg.slug}</span>
      </nav>

      <header class="PackageHeader">
        <QuiltBlock {...block} size={88} class="PackageHeader-block" />
        <div>
          <h1 class="PackageHeader-name">
            <span class="PackageCard-scope">@quilted/</span>
            {pkg.slug}
          </h1>
          <p class="PackageHeader-description">{pkg.description}</p>
          <div class="PackageHeader-meta">
            <StabilityBadge stability={pkg.stability} />
            <span class="Pill">v{pkg.version}</span>
            {pkg.lastReleased && (
              <span class="PackageHeader-date">
                Released {formatDate(pkg.lastReleased)}
              </span>
            )}
          </div>
        </div>
      </header>

      <div class="PackagePage-grid">
        <div class="PackagePage-main">
          <InstallTabs name={pkg.name} />

          {pkg.stability !== 'stable' && (
            <aside
              class="Callout"
              data-kind={pkg.stability === 'compat' ? 'note' : 'warning'}
            >
              <p class="Callout-title">{stability.label}</p>
              <p>
                {stability.description}{' '}
                {pkg.stability === 'pre-1.0' && (
                  <>
                    Pin a minor range (like <code>~{pkg.version}</code>) and
                    check the{' '}
                    <a href={`/packages/${pkg.slug}/changelog`}>changelog</a>{' '}
                    when you move up. See{' '}
                    <a href="/docs/versioning">versioning</a>.
                  </>
                )}
              </p>
            </aside>
          )}

          {content.readme ? (
            <Article html={content.readme.html} class="PackagePage-readme" />
          ) : (
            <div class="EmptyReadme Patch">
              <QuiltBlock
                pattern="nine-patch"
                colors={['cream', 'butter', 'lavender']}
                size={40}
              />
              <div>
                <p>
                  This package doesn’t have its own guide yet — it’s usually
                  reached through <a href="/packages/quilt">@quilted/quilt</a>.
                </p>
                {content.mentionedIn.length > 0 && (
                  <p>The docs pages below show it in use.</p>
                )}
              </div>
            </div>
          )}

          {content.recentReleases.length > 0 && (
            <section class="RecentReleases">
              <header class="RecentReleases-header">
                <h2>Recent releases</h2>
                <a href={`/packages/${pkg.slug}/changelog`}>
                  All {pkg.releaseCount} releases{' '}
                  <Icon name="arrowRight" size={14} />
                </a>
              </header>
              {content.recentReleases.map((release) => (
                <article class="Release" key={release.version}>
                  <header>
                    <h3>v{release.version}</h3>
                    {release.date && (
                      <time dateTime={release.date}>
                        {formatDate(release.date)}
                      </time>
                    )}
                  </header>
                  <Article html={release.html} class="Prose--compact" />
                </article>
              ))}
            </section>
          )}
        </div>

        <aside class="PackagePage-aside">
          <section class="InfoCard Patch">
            <h2>Entry points</h2>
            <ul class="EntryList">
              {pkg.entries.map((entry) => (
                <li key={entry}>
                  <code>
                    {entry === '.'
                      ? pkg.name
                      : `${pkg.name}/${entry.replace(/^\.\//, '')}`}
                  </code>
                </li>
              ))}
            </ul>
          </section>

          {pkg.quiltDependencies.length > 0 && (
            <section class="InfoCard Patch">
              <h2>Built from</h2>
              <ul class="LinkList">
                {pkg.quiltDependencies.map((name) => (
                  <li key={name}>
                    <a href={`/packages/${name.replace('@quilted/', '')}`}>
                      {name}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {pkg.peerDependencies.length > 0 && (
            <section class="InfoCard Patch">
              <h2>Peer dependencies</h2>
              <ul class="LinkList">
                {pkg.peerDependencies.map((name) => (
                  <li key={name}>
                    <code>{name}</code>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {content.mentionedIn.length > 0 && (
            <section class="InfoCard Patch">
              <h2>In the docs</h2>
              <ul class="LinkList">
                {content.mentionedIn.map((doc) => (
                  <li key={doc.slug}>
                    <a href={`/docs/${doc.slug}`}>{doc.title}</a>
                  </li>
                ))}
              </ul>
              {content.mentionedInTotal > content.mentionedIn.length && (
                <p class="InfoCard-more">
                  …and {content.mentionedInTotal - content.mentionedIn.length}{' '}
                  more pages
                </p>
              )}
            </section>
          )}

          <section class="InfoCard Patch">
            <h2>Links</h2>
            <ul class="LinkList">
              <li>
                <a href={`/packages/${pkg.slug}/changelog`}>
                  <Icon name="history" size={15} /> Changelog
                </a>
              </li>
              <li>
                <a
                  href={`https://www.npmjs.com/package/${pkg.name}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Icon name="package" size={15} /> npm
                </a>
              </li>
              <li>
                <a
                  href={`${GITHUB}/tree/main/${pkg.directory}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Icon name="github" size={15} /> Source
                </a>
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
