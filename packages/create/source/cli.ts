import {AbortError, stripIndent, color, parseArguments} from '@quilted/cli-kit';

import {printHelp} from './help.ts';
import {prompt} from './shared.ts';
import {
  resolveProjectKind,
  ACCEPTED_PROJECT_KINDS,
  type ProjectKind,
} from './kinds.ts';

run().catch((error) => {
  if (AbortError.test(error)) return;

  console.error(error);
  process.exitCode = 1;
});

async function run() {
  const permissiveArgs = parseArguments(
    {'--help': Boolean, '-h': '--help', '--package-manager': String},
    {permissive: true},
  );

  const firstArgument = permissiveArgs._[0];

  let kind: ProjectKind | undefined =
    firstArgument == null || firstArgument.startsWith('-')
      ? undefined
      : resolveProjectKind(firstArgument);

  if (firstArgument != null && !firstArgument.startsWith('-') && !kind) {
    console.error(
      `${color.red(color.bold('Error:'))} unknown project kind ${color.bold(
        JSON.stringify(firstArgument),
      )}. Expected one of: ${ACCEPTED_PROJECT_KINDS.map((kind) =>
        color.magenta(kind),
      ).join(', ')}.`,
    );
    console.error();
    printHelp({
      packageManager: permissiveArgs['--package-manager']?.toLowerCase(),
    });
    process.exitCode = 1;
    return;
  }

  const header = stripIndent`
      🧵 ${color.bold('quilt create')}
    `;

  console.log(header);
  console.log();

  if (permissiveArgs['--help'] && !kind) {
    printHelp({
      packageManager: permissiveArgs['--package-manager']?.toLowerCase(),
    });
    return;
  }

  if (kind == null) {
    kind = (await prompt({
      type: 'select',
      message: 'What kind of project would you like to create?',
      choices: [
        {title: 'App', value: 'app'},
        {title: 'Module', value: 'module'},
        {title: 'Package', value: 'package'},
        {title: 'Service', value: 'server'},
      ],
    })) as ProjectKind;
  }

  switch (kind) {
    case 'app': {
      const {createApp} = await import('./app.ts');
      await createApp();
      break;
    }
    case 'module': {
      const {createModule} = await import('./module.ts');
      await createModule();
      break;
    }
    case 'package': {
      const {createProject} = await import('./package.ts');
      await createProject();
      break;
    }
    case 'server': {
      const {createServer} = await import('./server.ts');
      await createServer();
      break;
    }
  }
}
