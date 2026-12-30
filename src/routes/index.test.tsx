import { describe, expect, it, vi } from 'vitest';
import { matchRoutes } from 'react-router-dom';
import { router } from '.';

vi.hoisted(() => {
  vi.stubEnv('VITE_API_URL', 'http://api.test/api');
});

describe('routes', () => {
  it('has the inbox inside the signed-in layout', () => {
    const matches = matchRoutes(router.routes, '/inbox');

    expect(matches?.map(match => match.route.path)).toEqual(['/', 'inbox']);
  });
});
