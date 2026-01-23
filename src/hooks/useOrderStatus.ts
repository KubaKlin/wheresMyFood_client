import { useCallback, useMemo } from 'react';
import { skipToken } from '@reduxjs/toolkit/query';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { useGetPublicOrderStatusQuery } from '../store/api/publicApi';
import type { PublicOrderStatusResponse } from '../types';

const POLLING_INTERVAL = 10000; // 10 seconds

type UseOrderStatusReturn = {
  order: PublicOrderStatusResponse | null;
  loading: boolean;
  error: string | null;
  notFound: boolean;
  canRetry: boolean;
  handleRetry: () => void;
};

const isFetchBaseQueryError = (
  error: unknown,
): error is FetchBaseQueryError => {
  if (!error || typeof error !== 'object') {
    return false;
  }
  return 'status' in error;
};

const parseErrorMessage = (error: unknown): string | null => {
  if (!error) {
    return null;
  }

  if (isFetchBaseQueryError(error)) {
    if (error.status === 404) {
      return 'Order not found';
    }

    const data = (error as FetchBaseQueryError).data;
    if (typeof data === 'string' && data) {
      return data;
    }

    if (data && typeof data === 'object' && 'message' in data) {
      const message = (data as { message?: unknown }).message;
      if (typeof message === 'string' && message) {
        return message;
      }
      if (
        Array.isArray(message) &&
        message.every((m) => typeof m === 'string')
      ) {
        return message.join(', ');
      }
    }

    return 'Request failed';
  }

  if (typeof error === 'object' && error && 'message' in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === 'string' && message) {
      return message;
    }
  }

  return 'Failed to fetch order status';
};

export const useOrderStatus = (
  orderId: string | undefined,
): UseOrderStatusReturn => {
  const parsedOrderId = useMemo(() => {
    if (!orderId) {
      return { value: null, error: 'Order ID is missing' as const };
    }

    const orderIdNum = parseInt(orderId, 10);
    if (Number.isNaN(orderIdNum)) {
      return { value: null, error: 'Invalid order ID' as const };
    }

    return { value: orderIdNum, error: null };
  }, [orderId]);

  const shouldSkipQuery = parsedOrderId.value === null;
  const queryArg = shouldSkipQuery ? skipToken : parsedOrderId.value;

  const {
    data,
    error: queryError,
    isLoading,
    refetch,
  } = useGetPublicOrderStatusQuery(queryArg, {
    pollingInterval: POLLING_INTERVAL,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });

  const messageFromQueryError = useMemo(
    () => parseErrorMessage(queryError),
    [queryError],
  );

  const notFound =
    !!queryError &&
    !data &&
    isFetchBaseQueryError(queryError) &&
    queryError.status === 404;

  const error = parsedOrderId.error ?? (!data ? messageFromQueryError : null);

  const handleRetry = useCallback(() => {
    if (shouldSkipQuery) {
      return;
    }
    refetch();
  }, [refetch, shouldSkipQuery]);

  return {
    order: data ?? null,
    loading: shouldSkipQuery ? false : isLoading,
    error,
    notFound,
    canRetry: !shouldSkipQuery,
    handleRetry,
  };
};
