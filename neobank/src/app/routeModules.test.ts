import { describe, expect, it } from 'vitest';
import { moduleFor, routeModules } from '@/app/routeModules';
import { pageTemplate } from '@/app/webVitals';

describe('route chunks', () => {
  it('maps each path to the chunk it needs', () => {
    expect(moduleFor('/accounts/acc-1001')).toBe(routeModules.account);
    expect(moduleFor('/accounts/acc-1001/explorer')).toBe(routeModules.explorer);
    expect(moduleFor('/activity')).toBe(routeModules.activity);
    expect(moduleFor('/')).toBeUndefined(); // the landing page is in the entry chunk
  });

  it('loads every lazy module and finds a component in it', async () => {
    const pages = await Promise.all(Object.values(routeModules).map((load) => load()));
    for (const module of pages) {
      const components = Object.values(module).filter((value) => typeof value === 'function');
      expect(components.length).toBeGreaterThan(0);
    }
  });
});

describe('web vitals', () => {
  it('reports pages by template, so account ids never leave the browser', () => {
    expect(pageTemplate('/accounts/acc-1002/explorer')).toBe('/accounts/:id/explorer');
    expect(pageTemplate('/activity')).toBe('/activity');
  });
});
