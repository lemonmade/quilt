import {QuiltBlock} from './QuiltBlock.tsx';

export function Logo() {
  return (
    <a href="/" class="Logo" aria-label="Quilt home">
      <QuiltBlock
        pattern="pinwheel"
        colors={['cream', 'rose', 'lavender']}
        class="Logo-mark"
      />
      <span class="Logo-word">quilt</span>
    </a>
  );
}
