import {useMemo, useState} from 'preact/hooks';

import {CATEGORIES, PACKAGES, STABILITY} from '../shared/content.ts';
import type {PackageSummary, Stability} from '../shared/types.ts';
import {Head} from '../components/Head.tsx';
import {QuiltBlock, Quilt, blockFor} from '../components/QuiltBlock.tsx';
import {StabilityBadge} from '../components/StabilityBadge.tsx';
import {Icon} from '../components/Icon.tsx';

const STABILITY_ORDER: Stability[] = [
  'stable',
  'pre-1.0',
  'compat',
  'prerelease',
];

export function PackagesPage() {
  const [query, setQuery] = useState('');
  const [stability, setStability] = useState<Stability | 'all'>('all');

  const counts = useMemo(() => {
    const counts = new Map<Stability, number>();
    for (const pkg of PACKAGES) {
      counts.set(pkg.stability, (counts.get(pkg.stability) ?? 0) + 1);
    }
    return counts;
  }, []);

  const filtered = PACKAGES.filter((pkg) => {
    if (stability !== 'all' && pkg.stability !== stability) return false;
    if (!query.trim()) return true;
    const haystack = `${pkg.name} ${pkg.description}`.toLowerCase();
    return query
      .toLowerCase()
      .split(/\s+/)
      .every((term) => haystack.includes(term));
  });

  return (
    <div class="PackagesPage">
      <Head
        title="Packages"
        description={`All ${PACKAGES.length} @quilted packages: what each one does, how stable it is, and every release.`}
      />
      <header class="PageHero">
        <Quilt columns={10} rows={2} seed="packages" class="PageHero-quilt" />
        <p class="Eyebrow">{PACKAGES.length} packages, one quilt</p>
        <h1>Packages</h1>
        <p class="PageHero-lede">
          Use <a href="/packages/quilt">@quilted/quilt</a> for everything at
          once, or pick out just the pieces you need. Each package shows how
          settled its API is, and keeps its full release history.
        </p>
      </header>

      <section
        class="StabilityLegend"
        aria-label="What the stability badges mean"
      >
        {STABILITY_ORDER.filter((key) => counts.has(key)).map((key) => (
          <button
            type="button"
            key={key}
            class="StabilityLegend-item"
            aria-pressed={stability === key}
            onClick={() => setStability(stability === key ? 'all' : key)}
          >
            <span class="StabilityLegend-head">
              <StabilityBadge stability={key} />
              <span class="StabilityLegend-count">{counts.get(key)}</span>
            </span>
            <span class="StabilityLegend-text">
              {STABILITY[key].description}
            </span>
          </button>
        ))}
      </section>

      <div class="PackagesPage-toolbar">
        <label class="FilterField">
          <Icon name="search" size={16} />
          <span class="VisuallyHidden">Filter packages</span>
          <input
            type="search"
            placeholder="Filter packages…"
            value={query}
            onInput={(event) => setQuery(event.currentTarget.value)}
          />
        </label>
        {stability !== 'all' && (
          <button
            type="button"
            class="Chip"
            onClick={() => setStability('all')}
          >
            Showing {STABILITY[stability].label} only{' '}
            <Icon name="close" size={14} />
          </button>
        )}
      </div>

      {CATEGORIES.map((category) => {
        const packages = filtered
          .filter((pkg) => pkg.category === category.id)
          // The all-in-one package leads its section.
          .sort(
            (a, b) => Number(b.slug === 'quilt') - Number(a.slug === 'quilt'),
          );
        if (packages.length === 0) return null;

        return (
          <section class="PackageCategory" key={category.id}>
            <header class="PackageCategory-header">
              <h2>{category.title}</h2>
              <p>{category.blurb}</p>
            </header>
            <div class="PackageGrid">
              {packages.map((pkg) => (
                <PackageCard pkg={pkg} key={pkg.slug} />
              ))}
            </div>
          </section>
        );
      })}

      {filtered.length === 0 && (
        <div class="EmptyState">
          <QuiltBlock
            pattern="hourglass"
            colors={['cream', 'lavender', 'peach']}
            size={56}
          />
          <p>No packages match that filter.</p>
        </div>
      )}
    </div>
  );
}

function PackageCard({pkg}: {pkg: PackageSummary}) {
  const block = blockFor(pkg.name);

  return (
    <a class="PackageCard Patch" href={`/packages/${pkg.slug}`}>
      <QuiltBlock {...block} size={44} class="PackageCard-block" />
      <span class="PackageCard-body">
        <span class="PackageCard-name">
          <span class="PackageCard-scope">@quilted/</span>
          {pkg.slug}
        </span>
        <span class="PackageCard-description">{pkg.description}</span>
        <span class="PackageCard-meta">
          <StabilityBadge stability={pkg.stability} size="small" />
          <span class="PackageCard-version">v{pkg.version}</span>
        </span>
      </span>
    </a>
  );
}
