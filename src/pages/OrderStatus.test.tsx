import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import OrderStatus from './OrderStatus';
import type { PublicOrderStatusResponse } from '../types';

vi.mock('../hooks/useOrderStatus', () => ({
  useOrderStatus: vi.fn(),
}));

const { useOrderStatus } = await import('../hooks/useOrderStatus');

const renderWithRoute = (initialPath: string) => {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="/o/:orderId" element={<OrderStatus />} />
      </Routes>
    </MemoryRouter>,
  );
};

const makeOrder = (
  overrides: Partial<PublicOrderStatusResponse> = {},
): PublicOrderStatusResponse => ({
  id: 9,
  name: 'Order name',
  status: 'IN_PROGRESS',
  additionalInfo: 'Some info',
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

describe('The OrderStatus page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('it shows spinner while loading and no order yet', () => {
    (useOrderStatus as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
      order: null,
      loading: true,
      error: null,
      notFound: false,
      canRetry: true,
      handleRetry: vi.fn(),
    });

    renderWithRoute('/o/9');

    expect(screen.getByLabelText(/loading order status/i)).toBeInTheDocument();
  });

  it('it shows not found error and allows retry', async () => {
    const handleRetry = vi.fn();
    (useOrderStatus as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
      order: null,
      loading: false,
      error: null,
      notFound: true,
      canRetry: true,
      handleRetry,
    });

    renderWithRoute('/o/9');

    expect(screen.getByText(/order not found/i)).toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(
      screen.getByRole('button', { name: /retry loading order status/i }),
    );

    expect(handleRetry).toHaveBeenCalledTimes(1);
  });

  it('shows error and allows retry on non-404 failures', async () => {
    const handleRetry = vi.fn();
    (useOrderStatus as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
      order: null,
      loading: false,
      error: 'Request failed',
      notFound: false,
      canRetry: true,
      handleRetry,
    });

    renderWithRoute('/o/9');

    expect(screen.getByText(/request failed/i)).toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(
      screen.getByRole('button', { name: /retry loading order status/i }),
    );

    expect(handleRetry).toHaveBeenCalledTimes(1);
  });

  it('it renders order content, READY banner, and items quantities', () => {
    (useOrderStatus as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
      order: makeOrder({ status: 'READY_TO_TAKE', name: undefined }),
      loading: false,
      error: null,
      notFound: false,
      canRetry: true,
      handleRetry: vi.fn(),
    });

    renderWithRoute('/o/9');

    expect(screen.getByText('Order #9')).toBeInTheDocument();
    expect(
      screen.getByText(/your order is ready — please collect it\./i),
    ).toBeInTheDocument();
    expect(screen.getByText(/items:/i)).toBeInTheDocument();
    expect(screen.getByText(/burger/i)).toBeInTheDocument();
    expect(screen.getByText(/quantity:\s*3/i)).toBeInTheDocument();
  });
});
