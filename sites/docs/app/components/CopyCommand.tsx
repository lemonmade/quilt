import {useState} from 'preact/hooks';

import {Icon} from './Icon.tsx';

/** A one-line terminal command with a copy button. */
export function CopyCommand({
  command,
  class: className,
}: {
  command: string;
  class?: string;
}) {
  const [copied, setCopied] = useState(false);

  return (
    <div class={['CopyCommand', className].filter(Boolean).join(' ')}>
      <span class="CopyCommand-prompt" aria-hidden="true">
        $
      </span>
      <code>{command}</code>
      <button
        type="button"
        class="CopyCommand-button"
        aria-label={copied ? 'Copied' : `Copy “${command}”`}
        onClick={() => {
          void navigator.clipboard.writeText(command).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          });
        }}
      >
        <Icon name={copied ? 'check' : 'copy'} size={16} />
      </button>
    </div>
  );
}

const MANAGERS = [
  {id: 'pnpm', command: (name: string) => `pnpm add ${name}`},
  {id: 'npm', command: (name: string) => `npm install ${name}`},
  {id: 'yarn', command: (name: string) => `yarn add ${name}`},
] as const;

/** Install instructions with a tab per package manager. */
export function InstallTabs({name}: {name: string}) {
  const [manager, setManager] =
    useState<(typeof MANAGERS)[number]['id']>('pnpm');
  const current = MANAGERS.find((option) => option.id === manager)!;

  return (
    <div class="InstallTabs">
      <div class="InstallTabs-tabs" role="tablist" aria-label="Package manager">
        {MANAGERS.map((option) => (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={option.id === manager}
            onClick={() => setManager(option.id)}
          >
            {option.id}
          </button>
        ))}
      </div>
      <CopyCommand command={current.command(name)} />
    </div>
  );
}
