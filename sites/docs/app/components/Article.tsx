import {useEffect, useRef} from 'preact/hooks';

/**
 * Pre-rendered Markdown. The HTML was produced at build time; this adds the
 * small interactive bits — code copy buttons — by delegation, so they work the
 * moment the page hydrates without a component per code block.
 */
export function Article({
  html,
  class: className,
}: {
  html: string;
  class?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (element == null) return;

    function onClick(event: MouseEvent) {
      const button = (event.target as Element).closest<HTMLButtonElement>(
        '[data-copy]',
      );
      if (button == null) return;

      const code = button.closest('.CodeBlock')?.querySelector('pre');
      if (code == null) return;

      void navigator.clipboard.writeText(code.innerText).then(() => {
        button.textContent = 'Copied!';
        button.dataset.copied = '';
        setTimeout(() => {
          button.textContent = 'Copy';
          delete button.dataset.copied;
        }, 1600);
      });
    }

    element.addEventListener('click', onClick);
    return () => element.removeEventListener('click', onClick);
  }, []);

  return (
    <div
      ref={ref}
      class={['Prose', className].filter(Boolean).join(' ')}
      dangerouslySetInnerHTML={{__html: html}}
    />
  );
}
