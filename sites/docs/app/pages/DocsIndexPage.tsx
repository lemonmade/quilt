import {NAVIGATION, PAGES, docURL, versionById} from '../shared/content.ts';
import {DocsLayout, sectionColors} from '../components/DocsLayout.tsx';
import {Head} from '../components/Head.tsx';
import {QuiltBlock} from '../components/QuiltBlock.tsx';
import {OutdatedVersionBanner} from '../components/VersionSwitcher.tsx';
import {CopyCommand} from '../components/CopyCommand.tsx';
import {NotFoundPage} from './NotFoundPage.tsx';

export function DocsIndexPage({versionId}: {versionId?: string}) {
  const version = versionById(versionId);
  if (version == null) return <NotFoundPage />;

  const sections = NAVIGATION[version.id] ?? [];
  const pages = PAGES[version.id] ?? {};

  return (
    <DocsLayout version={version} slug="">
      <Head
        title={
          version.latest
            ? 'Documentation'
            : `Documentation for v${version.label}`
        }
        description={version.index.description}
      />
      <div class="Doc DocsIndex">
        <OutdatedVersionBanner version={version} slug="" />
        <header class="Doc-header">
          <p class="Eyebrow">Version {version.label}</p>
          <h1 class="Doc-title">{version.index.title}</h1>
          {version.index.description && (
            <p class="Doc-lede">{version.index.description}</p>
          )}
          {version.latest && <CopyCommand command="pnpm create @quilted" />}
        </header>

        <div class="DocsIndex-grid">
          {sections.map((section) => (
            <section class="DocsIndex-section Patch" key={section.title}>
              <header>
                <QuiltBlock
                  pattern={section.block}
                  colors={sectionColors(section.title)}
                  size={40}
                  dots
                />
                <h2>{section.title}</h2>
              </header>
              <ul>
                {section.items.map((item) => (
                  <li key={item.slug}>
                    <a href={docURL(version, item.slug)}>
                      <span class="DocsIndex-title">{item.title}</span>
                      {pages[item.slug]?.description && (
                        <span class="DocsIndex-description">
                          {truncate(pages[item.slug]!.description, 110)}
                        </span>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </DocsLayout>
  );
}

function truncate(text: string, length: number) {
  if (text.length <= length) return text;
  return `${text.slice(0, text.lastIndexOf(' ', length))}…`;
}
