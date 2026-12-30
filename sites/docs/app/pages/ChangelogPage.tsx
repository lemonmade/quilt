import {useState} from 'preact/hooks';
import {changelogLoader} from 'quilt-docs:loaders';

import {packageBySlug} from '../shared/content.ts';
import {changelogKey, useModule} from '../shared/modules.ts';
import type {ChangelogContent} from '../shared/types.ts';
import {formatDate} from '../shared/format.ts';
import {Article} from '../components/Article.tsx';
import {Head} from '../components/Head.tsx';
import {QuiltBlock, blockFor} from '../components/QuiltBlock.tsx';
import {StabilityBadge} from '../components/StabilityBadge.tsx';
import {NotFoundPage} from './NotFoundPage.tsx';

type Release = ChangelogContent['releases'][number];

export function ChangelogPage({slug}: {slug: string}) {
  const pkg = packageBySlug(slug);
  const loader = changelogLoader(slug);
  if (pkg == null || loader == null) return <NotFoundPage />;

  const {releases} = useModule(changelogKey(slug), loader);
  const [onlyNotable, setOnlyNotable] = useState(false);

  const visible = onlyNotable
    ? releases.filter((release) => release.bump !== 'patch')
    : releases;
  const lines = groupByLine(visible);

  return (
    <div class="ChangelogPage" key={slug}>
      <Head
        title={`${pkg.name} changelog`}
        description={`Every release of ${pkg.name}, newest first.`}
      />
      <nav class="Breadcrumbs" aria-label="Breadcrumb">
        <a href="/packages">Packages</a>
        <span aria-hidden="true">/</span>
        <a href={`/packages/${pkg.slug}`}>{pkg.slug}</a>
        <span aria-hidden="true">/</span>
        <span>Changelog</span>
      </nav>

      <header class="PackageHeader">
        <QuiltBlock
          {...blockFor(pkg.name)}
          size={72}
          class="PackageHeader-block"
        />
        <div>
          <p class="Eyebrow">Changelog</p>
          <h1 class="PackageHeader-name">{pkg.name}</h1>
          <div class="PackageHeader-meta">
            <StabilityBadge stability={pkg.stability} />
            <span class="PackageHeader-date">
              {releases.length} releases, from v{releases.at(-1)?.version} to v
              {releases[0]?.version}
            </span>
          </div>
        </div>
      </header>

      <div class="ChangelogPage-grid">
        <aside class="ChangelogPage-lines">
          <label class="Toggle">
            <input
              type="checkbox"
              checked={onlyNotable}
              onChange={(event) => setOnlyNotable(event.currentTarget.checked)}
            />
            <span>Hide patch releases</span>
          </label>
          <p class="Toc-title">Release lines</p>
          <ul>
            {lines.map((line) => (
              <li key={line.id}>
                <a href={`#line-${line.id}`}>
                  v{line.id}.x{' '}
                  <span class="ChangelogPage-count">
                    {line.releases.length}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </aside>

        <ol class="Timeline">
          {lines.map((line) => (
            <li class="Timeline-line" key={line.id} id={`line-${line.id}`}>
              <h2 class="Timeline-lineTitle">v{line.id}.x</h2>
              <ol>
                {line.releases.map((release) => (
                  <li
                    class="Timeline-release"
                    key={release.version}
                    id={`v${release.version}`}
                  >
                    <span
                      class="Timeline-knot"
                      data-bump={release.bump}
                      aria-hidden="true"
                    />
                    <header>
                      <h3>
                        <a href={`#v${release.version}`}>v{release.version}</a>
                      </h3>
                      <span class="BumpBadge" data-bump={release.bump}>
                        {release.bump === 'initial'
                          ? 'first release'
                          : release.bump}
                      </span>
                      {release.date && (
                        <time dateTime={release.date}>
                          {formatDate(release.date)}
                        </time>
                      )}
                    </header>
                    <Article html={release.html} class="Prose--compact" />
                  </li>
                ))}
              </ol>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function groupByLine(releases: Release[]) {
  const lines: {id: string; releases: Release[]}[] = [];

  for (const release of releases) {
    const [major, minor] = release.version.split('.');
    // Before 1.0 every minor is its own line; after, every major is.
    const id = major === '0' ? `${major}.${minor}` : `${major}`;
    const last = lines.at(-1);
    if (last?.id === id) last.releases.push(release);
    else lines.push({id, releases: [release]});
  }

  return lines;
}
