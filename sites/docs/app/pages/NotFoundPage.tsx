import {NotFound} from '@quilted/quilt/server';

import {Head} from '../components/Head.tsx';
import {QuiltBlock} from '../components/QuiltBlock.tsx';

export function NotFoundPage() {
  return (
    <div class="NotFound">
      <NotFound />
      <Head title="Page not found" />
      <div class="NotFound-art" aria-hidden="true">
        <QuiltBlock
          pattern="pinwheel"
          colors={['cream', 'rose', 'lavender']}
          dots
        />
        <QuiltBlock
          pattern="star"
          colors={['cream', 'butter', 'sky', 'peach']}
        />
        <div class="NotFound-hole" />
        <QuiltBlock
          pattern="log-cabin"
          colors={['cream', 'mint', 'lilac', 'peach']}
        />
      </div>
      <p class="Eyebrow">404</p>
      <h1>This square’s gone missing</h1>
      <p>
        We couldn’t find the page you were looking for. It may have moved when
        the docs were last re-stitched.
      </p>
      <div class="NotFound-actions">
        <a class="Button" href="/docs">
          Browse the docs
        </a>
        <a class="Button Button--ghost" href="/">
          Go home
        </a>
      </div>
    </div>
  );
}
