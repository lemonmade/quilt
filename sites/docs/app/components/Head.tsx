import {Title, Meta} from '@quilted/quilt/browser';

/** The `<head>` details every page declares for itself. */
export function Head({
  title,
  description,
}: {
  title?: string;
  description?: string;
}) {
  const fullTitle = title
    ? `${title} · Quilt`
    : 'Quilt — fast, small, focused web apps';
  const summary =
    description ||
    'Quilt is a small, focused framework for building fast web apps, packages, and services with Preact and TypeScript.';

  return (
    <>
      <Title>{fullTitle}</Title>
      <Meta name="description" content={summary} />
      <Meta property="og:title" content={fullTitle} />
      <Meta property="og:description" content={summary} />
      <Meta property="og:type" content="website" />
    </>
  );
}
