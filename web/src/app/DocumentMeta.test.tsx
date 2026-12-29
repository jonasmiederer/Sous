import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { DEFAULT_TITLE, DocumentMeta, isIndexable, pageTitle } from './DocumentMeta';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <DocumentMeta />
    </MemoryRouter>,
  );
}

const robots = () => document.head.querySelector('meta[name="robots"]')?.getAttribute('content');
const canonical = () => document.head.querySelector('link[rel="canonical"]')?.getAttribute('href');

describe('DocumentMeta', () => {
  it('titles pages by exact path, then prefix, else the default', () => {
    expect(pageTitle('/sign-in')).toBe('Sign in · Sous');
    expect(pageTitle('/plans/new')).toBe('New meal plan · Sous');
    expect(pageTitle('/plans/abc')).toBe('Meal plan · Sous');
    expect(pageTitle('/grocery/lists/l1')).toBe('Grocery list · Sous');
    expect(pageTitle('/')).toBe(DEFAULT_TITLE);
  });

  it('only the signed-out pages are indexable', () => {
    expect(isIndexable('/sign-in')).toBe(true);
    expect(isIndexable('/sign-up')).toBe(true);
    for (const p of ['/', '/sign-up/confirm', '/plans', '/fridge', '/invitations/x']) expect(isIndexable(p)).toBe(false);
  });

  it('sets title, robots and canonical for a public page', () => {
    renderAt('/sign-up');
    expect(document.title).toBe('Create an account · Sous');
    expect(robots()).toBe('index, follow');
    expect(canonical()).toBe(`${window.location.origin}/sign-up`);
  });

  it('marks signed-in screens noindex and drops the canonical link', () => {
    renderAt('/sign-in').unmount();
    expect(canonical()).toBeDefined();
    renderAt('/fridge');
    expect(document.title).toBe('Fridge · Sous');
    expect(robots()).toBe('noindex, nofollow');
    expect(canonical()).toBeUndefined();
  });
});
