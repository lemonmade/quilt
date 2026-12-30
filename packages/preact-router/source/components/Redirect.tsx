import {useLayoutEffect} from 'preact/hooks';
import type {NavigateTo} from '@quilted/routing';
import {useNavigation} from '../hooks/navigation.ts';

export interface RedirectProps {
  /**
   * The location to redirect to.
   */
  to: NavigateTo;
}

/**
 * Redirects to a new location.
 *
 * During server rendering, this component throws a `302` `Response` with a
 * `Location` header pointing at the resolved `to` location, which Quilt’s
 * server rendering turns into a redirect response.
 *
 * In the browser, this component renders nothing, and replaces the current
 * history entry with the `to` location (so that pressing “back” does not
 * return to the page that redirected).
 */
export function Redirect({to}: RedirectProps) {
  const navigation = useNavigation();

  if (typeof document === 'undefined') {
    throw new Response(null, {
      status: 302,
      headers: {
        Location: navigation.resolve(to).url.href,
      },
    });
  }

  const href = navigation.resolve(to).url.href;

  useLayoutEffect(() => {
    navigation.navigate(href, {replace: true});
  }, [navigation, href]);

  return null;
}
