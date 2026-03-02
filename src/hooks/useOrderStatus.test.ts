import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useOrderStatus } from './useOrderStatus';
import type { PublicOrderStatusResponse } from '../types';

vi.mock('../store/api/publicApi', () => ({
  useGetPublicOrderStatusQuery: vi.fn(),
}));

const { useGetPublicOrderStatusQuery } = await import('../store/api/publicApi');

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

  it('it calls RTKQ query with pollingInterval=10s and returns data', () => {
    const refetch = vi.fn();
    (
      useGetPublicOrderStatusQuery as unknown as ReturnType<typeof vi.fn>
    ).mockReturnValue({
      data: makeOrder(),
      error: undefined,
      isLoading: false,
      refetch,
    });

    const { result } = renderHook(() => useOrderStatus('9'));

    expect(useGetPublicOrderStatusQuery).toHaveBeenCalledWith(
      9,
      expect.objectContaining({
        pollingInterval: 10_000,
      }),
    );
    expect(result.current.order?.id).toBe(9);
    expect(result.current.loading).toBe(false);
    expect(result.current.notFound).toBe(false);
    expect(result.current.canRetry).toBe(true);
  });

  it('it sets notFound=true when RTKQ returns 404', () => {
    (
      useGetPublicOrderStatusQuery as unknown as ReturnType<typeof vi.fn>
    ).mockReturnValue({
      data: undefined,
      error: { status: 404, data: null },
      isLoading: false,
      refetch: vi.fn(),
    });

    const { result } = renderHook(() => useOrderStatus('9'));

    expect(result.current.notFound).toBe(true);
    expect(result.current.order).toBeNull();
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBe('Order not found');
    expect(result.current.canRetry).toBe(true);
  });

  it('it enables polling every 10s via RTKQ option', () => {
    (
      useGetPublicOrderStatusQuery as unknown as ReturnType<typeof vi.fn>
    ).mockReturnValue({
      data: makeOrder(),
      error: undefined,
      isLoading: false,
      refetch: vi.fn(),
    });

    renderHook(() => useOrderStatus('9'));

    const [, options] = (
      useGetPublicOrderStatusQuery as unknown as ReturnType<typeof vi.fn>
    ).mock.calls[0] as [number, { pollingInterval?: number }];
    expect(options.pollingInterval).toBe(10_000);
  });

  it('it handleRetry triggers refetch', async () => {
    const refetch = vi.fn();
    (
      useGetPublicOrderStatusQuery as unknown as ReturnType<typeof vi.fn>
    ).mockReturnValue({
      data: undefined,
      error: { status: 404, data: null },
      isLoading: false,
      refetch,
    });

    const { result } = renderHook(() => useOrderStatus('9'));

    await act(async () => {
      result.current.handleRetry();
    });

    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it('it returns validation errors without querying when orderId is missing/invalid', () => {
    (
      useGetPublicOrderStatusQuery as unknown as ReturnType<typeof vi.fn>
    ).mockReturnValue({
      data: undefined,
      error: undefined,
      isLoading: false,
      refetch: vi.fn(),
    });

    const missing = renderHook(() => useOrderStatus(undefined));
    expect(missing.result.current.error).toBe('Order ID is missing');
    expect(missing.result.current.canRetry).toBe(false);

    const invalid = renderHook(() => useOrderStatus('abc'));
    expect(invalid.result.current.error).toBe('Invalid order ID');
    expect(invalid.result.current.canRetry).toBe(false);
  });
});
