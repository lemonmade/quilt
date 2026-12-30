import {existsSync} from 'fs';
import {spawn} from 'child_process';

export type PackageManager = 'npm' | 'yarn' | 'pnpm';

export interface PackageManagerRunner {
  readonly type: PackageManager;
  readonly commands: {
    run(command: string, ...args: string[]): string;
    install(...args: string[]): string;
  };
  install(): Promise<void>;
  run(command: string, args: string[]): Promise<void>;
}

const VALID_PACKAGE_MANAGERS = new Set<PackageManager>(['npm', 'pnpm', 'yarn']);

/**
 * Creates a helper for running commands with the given package manager.
 * `install()` and `run()` spawn the package manager asynchronously (inheriting
 * this process’s stdio), and reject if the command exits unsuccessfully.
 */
export function createPackageManagerRunner(
  type: PackageManager,
  {root = process.cwd()}: {root?: string} = {},
): PackageManagerRunner {
  return {
    type,
    commands: {
      run(command, ...args) {
        return type === 'npm'
          ? `npm run ${command}${stringifyArgs(args)}`
          : `${type} ${command}${stringifyArgs(args)}`;
      },
      install(...args) {
        return `${type} install${stringifyArgs(args)}`;
      },
    },
    async install() {
      try {
        await runCommand(`corepack use ${type}@latest`, {cwd: root});
      } catch {
        // intentional noop
      }

      await runCommand(`${type} install`, {cwd: root});
    },
    async run(command, args) {
      await runCommand(`${type} ${command}${stringifyArgs(args)}`, {
        cwd: root,
      });
    },
  };
}

/**
 * Runs a shell command asynchronously, inheriting this process’s stdio. The
 * returned promise resolves when the command exits successfully, and rejects
 * if it cannot be started, exits with a non-zero code, or is killed by a signal.
 */
function runCommand(command: string, {cwd}: {cwd: string}) {
  return new Promise<void>((resolve, reject) => {
    const child = spawn(command, {cwd, stdio: 'inherit', shell: true});

    child.once('error', reject);
    child.once('close', (code, signal) => {
      if (code === 0) {
        resolve();
      } else {
        reject(
          new Error(
            signal
              ? `Command failed: ${command} (killed by ${signal})`
              : `Command failed: ${command} (exit code ${code})`,
          ),
        );
      }
    });
  });
}

function stringifyArgs(args: any[]) {
  return args.length === 0 ? '' : ` ${args.join(' ')}`;
}

export async function getPackageManager(
  explicitPackageManager?: string,
): Promise<PackageManager | undefined> {
  if (explicitPackageManager) {
    const normalizedPackageManager =
      explicitPackageManager.toLowerCase() as any;

    return VALID_PACKAGE_MANAGERS.has(normalizedPackageManager)
      ? normalizedPackageManager
      : undefined;
  }

  const npmUserAgent = process.env['npm_config_user_agent'];

  if (npmUserAgent?.includes('pnpm') || existsSync('pnpm-lock.yaml')) {
    return 'pnpm';
  } else if (npmUserAgent?.includes('yarn') || existsSync('yarn.lock')) {
    return 'yarn';
  } else if (npmUserAgent?.includes('npm') || existsSync('package-lock.json')) {
    return 'npm';
  }
}
