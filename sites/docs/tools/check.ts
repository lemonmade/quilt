/**
 * `pnpm docs.check`: builds the docs content exactly as the site does, and
 * fails on anything the site would quietly paper over — a link to a page that
 * doesn't exist, a page missing from `documentation/README.md`, a published
 * package without a README.
 */

import {buildContent} from './content/plugin.ts';

const {problems, versions, packages} = await buildContent();

if (problems.length > 0) {
  console.error(
    `Found ${problems.length} docs problem${problems.length === 1 ? '' : 's'}:\n`,
  );
  for (const problem of [...new Set(problems)].sort()) {
    console.error(`  • ${problem}`);
  }
  process.exitCode = 1;
} else {
  const pages = versions[0]?.docs.size ?? 0;
  console.log(
    `Docs look good: ${pages} pages, ${packages.length} packages, ${versions.length} versions.`,
  );
}
