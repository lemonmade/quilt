// @vitest-environment jsdom

import {describe, it, expect, beforeEach, afterEach} from 'vitest';
import {render as preactRender} from 'preact';
import {act} from 'preact/test-utils';
import {BrowserHeadElements, type BrowserDetails} from '@quilted/browser';

import {render} from '../browser.tsx';
import {useThemeColor} from '../hooks/theme-color.ts';

describe('useThemeColor()', () => {
  let container: HTMLElement;
  let browser: BrowserDetails;

  beforeEach(() => {
    document.head.innerHTML = '';
    container = document.createElement('div');
    document.body.append(container);
    browser = {metas: new BrowserHeadElements('meta')} as any;
  });

  afterEach(() => {
    act(() => {
      preactRender(null, container);
    });
    container.remove();
  });

  function mount(element: preact.ComponentChild) {
    act(() => {
      render(element, {element: container, browser});
    });
  }

  function themeColorMetas() {
    return Array.from(
      document.head.querySelectorAll('meta[name="theme-color"]'),
    ).map((meta) => ({
      content: meta.getAttribute('content'),
      media: meta.getAttribute('media'),
    }));
  }

  it('adds a theme-color meta tag when called without options', () => {
    function ThemeColor() {
      useThemeColor('#ff0000');
      return null;
    }

    mount(<ThemeColor />);

    expect(themeColorMetas()).toStrictEqual([
      {content: '#ff0000', media: null},
    ]);
  });

  it('adds a media query for prefersColorScheme', () => {
    function ThemeColor() {
      useThemeColor('#000000', {prefersColorScheme: 'dark'});
      return null;
    }

    mount(<ThemeColor />);

    expect(themeColorMetas()).toStrictEqual([
      {content: '#000000', media: '(prefers-color-scheme: dark)'},
    ]);
  });
});
