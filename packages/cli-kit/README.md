# `@quilted/cli-kit`

A small toolkit for writing Node CLIs: argument parsing, prompts, colors, template copying, and package manager detection in one import.

## Installation

```bash
# npm
npm install @quilted/cli-kit --save
# pnpm
pnpm add @quilted/cli-kit
# yarn
yarn add @quilted/cli-kit
```

This package powers [`@quilted/create`](../create/README.md). You only need it if you are building a CLI of your own.

## Usage

Everything is exported from the package root:

| Export                                                | What it does                                                                                             |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `parseArguments()`                                    | Parses command-line flags (re-exported from [`arg`](https://github.com/vercel/arg))                      |
| `prompt()`                                            | Asks a single question (built on [`prompts`](https://github.com/terkelg/prompts))                        |
| `color`                                               | Terminal colors (re-exported from [`colorette`](https://github.com/jorgebucaran/colorette))              |
| `stripIndent`                                         | Removes indentation from template strings (from [`common-tags`](https://github.com/zspecza/common-tags)) |
| `createTemplate()`, `createPackageTemplates()`        | Copy a directory of template files into a new project                                                    |
| `getPackageManager()`, `createPackageManagerRunner()` | Detect and run npm, pnpm, or yarn                                                                        |
| `AbortError`, `EventEmitter`, `on()`, `once()`, …     | Re-exported from [`@quilted/events`](../events/README.md)                                                |

### Arguments and prompts

`prompt()` takes a [`prompts` question](https://github.com/terkelg/prompts#-prompt-objects) without a `name`, and returns the answer directly. Its return type follows the prompt `type`, so `confirm` returns a `boolean`. If the user cancels, it throws an `AbortError`.

```ts
import {parseArguments, prompt, color} from '@quilted/cli-kit';

const args = parseArguments({'--name': String, '--yes': Boolean});

const name =
  args['--name'] ??
  (await prompt({type: 'text', message: 'What is your project called?'}));

const confirmed =
  args['--yes'] ??
  (await prompt({type: 'confirm', message: `Create ${name}?`, initial: true}));

if (confirmed) console.log(color.green(`Creating ${name}…`));
```

### Templates

`createPackageTemplates()` finds the root of the package containing `from` (usually `import.meta.url`) and loads named templates from a directory inside it. `createTemplate()` works on any directory.

```ts
import {createPackageTemplates} from '@quilted/cli-kit';

const templates = await createPackageTemplates({
  from: import.meta.url,
  directory: 'templates',
});

const template = await templates.load('app');

await template.copy('./my-app', {
  handleFile(file, {read}) {
    // Return `false` to skip a file, or a string to replace its content.
    if (file === 'README.md') return false;
    return true;
  },
});
```

When copying, files whose names start with `_` are written with a leading `.` instead, so `_gitignore` becomes `.gitignore`. `template.read(file)` returns a single file’s content.

### Package managers

`getPackageManager()` returns `'npm'`, `'pnpm'`, or `'yarn'`. It validates an explicit choice if you pass one, and otherwise checks the `npm_config_user_agent` environment variable and the lockfiles in the current directory. It returns `undefined` when it can’t tell.

```ts
import {getPackageManager, createPackageManagerRunner} from '@quilted/cli-kit';

const packageManager = createPackageManagerRunner(
  (await getPackageManager()) ?? 'npm',
  {root: './my-app'},
);

await packageManager.install();
console.log(`Next, run ${packageManager.commands.run('develop')}`);
```

`commands.run()` and `commands.install()` only build command strings for you to print. `install()` and `run()` execute them in `root`.
