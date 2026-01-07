import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useOrderStatus } from './useOrderStatus';
import type { PublicOrderStatusResponse } from '../types';

vi.mock('../api/public', () => ({
  getPublicOrderStatus: vi.fn(),
}));

const { getPublicOrderStatus } = await import('../api/public');

const makeOrder = (
  overrides: Partial<PublicOrderStatusResponse> = {},
): PublicOrderStatusResponse => ({
  id: 9,
  name: 'John',
  status: 'IN_PROGRESS',
  additionalInfo: 'No onions',
  items: [
    {
      id: 1,
      dishId: 2,
      quantity: 3,
      dish: { id: 2, name: 'Burger', price: 10 },
    },
  ],
  ...overrides,
});

describe('The useOrderStatus', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('it fetches order on mount and sets loading=false', async () => {
    vi.useFakeTimers();
    (
      getPublicOrderStatus as unknown as ReturnType<typeof vi.fn>
    ).mockResolvedValue(makeOrder());

    const { result } = renderHook(() => useOrderStatus('9'));

    expect(result.current.loading).toBe(true);

    await act(async () => {
      // initial fetch is async, but we must NOT run all timers because setInterval repeats
      await Promise.resolve();
    });

    expect(getPublicOrderStatus).toHaveBeenCalledWith(9);
    expect(result.current.order?.id).toBe(9);
    expect(result.current.loading).toBe(false);
    expect(result.current.notFound).toBe(false);
  });

  it('it sets notFound=true when API returns Order not found', async () => {
    vi.useFakeTimers();
    (
      getPublicOrderStatus as unknown as ReturnType<typeof vi.fn>
    ).mockRejectedValue(new Error('Order not found'));

    const { result } = renderHook(() => useOrderStatus('9'));

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.notFound).toBe(true);
    expect(result.current.order).toBeNull();
    expect(result.current.loading).toBe(false);
  });

  it('it polls every 10s', async () => {
    vi.useFakeTimers();
    (
      getPublicOrderStatus as unknown as ReturnType<typeof vi.fn>
    ).mockResolvedValue(makeOrder());

    renderHook(() => useOrderStatus('9'));

    await act(async () => {
      await Promise.resolve();
    });

    const initialCalls = (
      getPublicOrderStatus as unknown as ReturnType<typeof vi.fn>
    ).mock.calls.length;
    expect(initialCalls).toBeGreaterThan(0);

    await act(async () => {
      vi.advanceTimersByTime(10_000);
      await Promise.resolve();
    });

    const afterPollCalls = (
      getPublicOrderStatus as unknown as ReturnType<typeof vi.fn>
    ).mock.calls.length;
    expect(afterPollCalls).toBeGreaterThan(initialCalls);
  });

  it('it handleRetry triggers a refetch', async () => {
    vi.useFakeTimers();
    const mock = getPublicOrderStatus as unknown as ReturnType<typeof vi.fn>;
    mock
      .mockRejectedValueOnce(new Error('Order not found'))
      .mockResolvedValueOnce(makeOrder());

    const { result } = renderHook(() => useOrderStatus('9'));

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.notFound).toBe(true);
    const callsBeforeRetry = mock.mock.calls.length;

    await act(async () => {
      result.current.handleRetry();
      await Promise.resolve();
    });

    expect(mock.mock.calls.length).toBeGreaterThan(callsBeforeRetry);
    expect(result.current.notFound).toBe(false);
    expect(result.current.order?.id).toBe(9);
  });
});
