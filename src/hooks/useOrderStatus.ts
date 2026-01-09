import { useEffect, useState, useCallback } from 'react';
import { getPublicOrderStatus } from '../api/public';
import type { PublicOrderStatusResponse } from '../types';

const POLLING_INTERVAL = 10000; // 10 seconds

type UseOrderStatusReturn = {
  order: PublicOrderStatusResponse | null;
  loading: boolean;
  error: string | null;
  notFound: boolean;
  handleRetry: () => void;
};

export const useOrderStatus = (
  orderId: string | undefined,
): UseOrderStatusReturn => {
  const [order, setOrder] = useState<PublicOrderStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  const fetchOrderStatus = useCallback(
    async (isInitialLoad = false) => {
      if (!orderId) {
        setError('Order ID is missing');
        if (isInitialLoad) {
          setLoading(false);
        }
        return;
      }

      try {
        const orderIdNum = parseInt(orderId, 10);
        if (isNaN(orderIdNum)) {
          setError('Invalid order ID');
          if (isInitialLoad) {
            setLoading(false);
          }
          return;
        }

        const orderData = await getPublicOrderStatus(orderIdNum);
        setOrder(orderData);
        setError(null);
        setNotFound(false);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to fetch order status';

        // Only update error state on initial load or if we don't have order data
        if (isInitialLoad || !order) {
          setError(errorMessage);

          if (errorMessage === 'Order not found') {
            setNotFound(true);
          }

          if (isInitialLoad) {
            setOrder(null);
          }
        }
      } finally {
        if (isInitialLoad) {
          setLoading(false);
        }
      }
    },
    [orderId, order],
  );

  useEffect(() => {
    if (!orderId) {
      setError('Order ID is missing');
      setLoading(false);
      return;
    }

    fetchOrderStatus(true);

    const intervalId = setInterval(() => {
      fetchOrderStatus(false);
    }, POLLING_INTERVAL);

    // Cleanup on unmount
    return () => {
      clearInterval(intervalId);
    };
  }, [orderId, fetchOrderStatus]);

  const handleRetry = useCallback(() => {
    setLoading(true);
    setError(null);
    setNotFound(false);
    fetchOrderStatus(true);
  }, [fetchOrderStatus]);

  return {
    order,
    loading,
    error,
    notFound,
    handleRetry,
  };
};
