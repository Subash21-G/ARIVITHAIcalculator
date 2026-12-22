import { it, expect, vi, afterEach } from 'vitest';
import { catalog } from './store';
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
it('recovers after a rate limit response', async () => {
  vi.useFakeTimers();
  const request = vi
    .fn()
    .mockResolvedValueOnce({ ok: false, status: 429 })
    .mockResolvedValue({ ok: true, json: async () => ({ defs: {}, foods: [{}] }) });
  vi.stubGlobal('fetch', request);
  const pending = catalog();
  await vi.runAllTimersAsync();
  expect((await pending).foods.length).toEqual(1);
  expect(request).toHaveBeenCalledTimes(2);
});
it('reports exhausted attempts', async () => {
  vi.useFakeTimers();
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(Error('Offline')));
  const pending = expect(catalog()).rejects.toThrow('unavailable');
  await vi.runAllTimersAsync();
  await pending;
});
