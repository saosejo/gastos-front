import { vi } from 'vitest';
import type { ExpenseList } from '../types';
import { API_URL, LOGIN_TOKEN, fakeStorage, jsonReply } from './fakeBrowser';

/** An item of `GET /captures`, as the backend sends it. */
export interface CaptureFixture {
  _id: string;
  amount: number | null;
  merchant: string | null;
  text: string | null;
  source: string | null;
  occurredAt: string | null;
  occurredOn: string | null;
  receivedAt: string;
  duplicateCount: number;
  possibleDuplicate: boolean;
}

export const capture = (fields: Partial<CaptureFixture> = {}): CaptureFixture => ({
  _id: 'p1',
  amount: 12.5,
  merchant: 'Costco',
  text: 'Apple Pay payment',
  source: 'iphone',
  occurredAt: '2026-12-20T17:05:09.000Z',
  occurredOn: '2026-12-20',
  receivedAt: '2026-12-20T17:05:12.000Z',
  duplicateCount: 0,
  possibleDuplicate: false,
  ...fields,
});

export const expenseList = (_id: string, name: string, categories: ExpenseList['categories']): ExpenseList => ({
  _id,
  name,
  budget: 0,
  categories,
  expenses: [],
  sharedWith: [],
  createdBy: { _id: 'u1', name: 'Ana', email: 'ana@example.com' },
  recurrence: { type: 'One-time' },
});

type Route = 'captures' | 'lists' | 'accept' | 'ignore';
/** An error status, no network, or a request that never ends. */
type Fault = number | 'offline' | 'hang';

interface Sent {
  route: Route;
  method: string;
  id?: string;
  authorization?: string;
  body?: unknown;
}

/** Stands in for the backend routes the inbox and the app shell use, and for localStorage. */
export function fakeInboxServer(initial: { captures?: CaptureFixture[]; lists?: ExpenseList[] } = {}) {
  const state = { captures: initial.captures ?? [], lists: initial.lists ?? [] };
  const faults = new Map<Route, Fault>();
  const requests: Sent[] = [];
  fakeStorage({ auth_token: LOGIN_TOKEN, user_id: 'u1' });

  const routes: [Route, string, RegExp][] = [
    ['captures', 'GET', /^\/captures$/],
    ['lists', 'GET', /^\/list\/getlists\/u1(\?.*)?$/],
    ['accept', 'POST', /^\/captures\/([^/]+)\/accept$/],
    ['ignore', 'POST', /^\/captures\/([^/]+)\/ignore$/],
  ];

  const remove = (id: string) => {
    state.captures = state.captures.filter(item => item._id !== id);
  };

  vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const path = String(input).replace(API_URL, '');
    const method = init.method ?? 'GET';
    if (path === '/users/auth/me') return jsonReply(200, { _id: 'u1', name: 'Ana', email: 'ana@example.com' });

    const match = routes.find(([, verb, pattern]) => verb === method && pattern.test(path));
    if (!match) return jsonReply(404, { message: 'Not found' });

    const [route, , pattern] = match;
    const id = route === 'accept' || route === 'ignore' ? pattern.exec(path)?.[1] : undefined;
    const body = init.body ? JSON.parse(init.body as string) : undefined;
    requests.push({ route, method, id, body, authorization: (init.headers as Record<string, string>)?.Authorization });

    const fault = faults.get(route);
    if (fault === 'hang') return new Promise<Response>(() => {});
    if (fault === 'offline') throw new TypeError('Failed to fetch');
    if (fault) return jsonReply(fault, { message: `Server said ${fault}` });

    if (route === 'captures') return jsonReply(200, state.captures);
    if (route === 'lists') return jsonReply(200, state.lists);

    remove(id!);
    if (route === 'ignore') return jsonReply(200, { message: 'Capture ignored' });
    return jsonReply(201, { _id: 'e1', ...body, createdBy: { _id: 'u1' } });
  }));

  return {
    state,
    remove,
    fail: (route: Route, fault: Fault) => faults.set(route, fault),
    recover: (route: Route) => faults.delete(route),
    sent: (route: Route) => requests.filter(request => request.route === route),
  };
}
