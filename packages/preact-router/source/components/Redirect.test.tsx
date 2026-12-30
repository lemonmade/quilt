// @vitest-environment jsdom

import {describe, it, expect, vi} from 'vitest';

import {render, TestNavigation} from '../tests/utilities.tsx';

import {Redirect} from './Redirect.tsx';

describe('<Redirect />', () => {
  it('replaces the current location in the browser instead of throwing', () => {
    const navigation = new TestNavigation('https://example.com/old');
    const navigate = vi.spyOn(navigation, 'navigate');

    using redirect = render(<Redirect to="/new" />, {navigation});

    expect(redirect).not.toBeNull();
    expect(navigate).toHaveBeenCalledWith('https://example.com/new', {
      replace: true,
    });
  });
});
