import {docLoader} from 'quilt-docs:loaders';

import {docURL, neighbours, versionById} from '../shared/content.ts';
import {docKey, useModule} from '../shared/modules.ts';
import {Article} from '../components/Article.tsx';
import {DocsLayout} from '../components/DocsLayout.tsx';
import {Head} from '../components/Head.tsx';
import {Icon} from '../components/Icon.tsx';
import {OutdatedVersionBanner} from '../components/VersionSwitcher.tsx';
import {NotFoundPage} from './NotFoundPage.tsx';

export function DocPage({versionId, slug}: {versionId?: string; slug: string}) {
  const version = versionById(versionId);
  const loader = version ? docLoader(version.id, slug) : undefined;

  if (version == null || loader == null) return <NotFoundPage />;

  const doc = useModule(docKey(version.id, slug), loader);
  const {section, previous, next} = neighbours(version, slug);

  return (
    <DocsLayout version={version} slug={slug} toc={doc.toc}>
      <Head title={doc.title} description={doc.description} />
      <article class="Doc" key={`${version.id}/${slug}`}>
        <OutdatedVersionBanner version={version} slug={slug} />
        <header class="Doc-header">
          {section && <p class="Eyebrow">{section}</p>}
          <h1 class="Doc-title">{doc.title}</h1>
        </header>
        <Article html={doc.html} />
        <footer class="Doc-footer">
          <a
            class="Doc-edit"
            href={doc.editUrl}
            target="_blank"
            rel="noreferrer"
          >
            <Icon name="pencil" size={16} />
            {version.latest
              ? 'Edit this page on GitHub'
              : 'View this page’s source'}
          </a>
          <nav class="PageNav" aria-label="Pagination">
            {previous ? (
              <a
                class="PageNav-link"
                data-direction="previous"
                href={docURL(version, previous.slug)}
              >
                <span class="PageNav-label">
                  <Icon name="arrowLeft" size={14} /> Previous
                </span>
                <span class="PageNav-title">{previous.title}</span>
              </a>
            ) : (
              <span />
            )}
            {next && (
              <a
                class="PageNav-link"
                data-direction="next"
                href={docURL(version, next.slug)}
              >
                <span class="PageNav-label">
                  Next <Icon name="arrowRight" size={14} />
                </span>
                <span class="PageNav-title">{next.title}</span>
              </a>
            )}
          </nav>
        </footer>
      </article>
    </DocsLayout>
  );
}
