import { apiRequest } from './client';
import type { ApiOrderSummary } from './orders';
export type Customer = { name: string | null; mobile: string };
export type CustomerSession = {
  customer: Customer | null;
  loginEnabled: boolean;
};

function call<T>(path: string, body?: unknown) {
  return apiRequest<T>('/api/v1/customer/' + path, {
    cache: 'no-store',
    credentials: 'include',
    ...(body ? { method: 'POST', body: JSON.stringify(body) } : {}),
  });
}
export const customerApi = {
  me: () => call<CustomerSession>('me'),
  request: (mobile: string) =>
    call<{ retryAfter: number; expiresIn: number }>('request', { mobile }),
  verify: (mobile: string, code: string) =>
    call<{ customer: Customer }>('verify', { mobile, code }),
  logout: () => call('logout', {}),
  orders: () => call<{ orders: ApiOrderSummary[] }>('orders'),
};
