import type { PublicOrderStatusResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const DEFAULT_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json',
};

export const getPublicOrderStatus = async (
  orderId: number,
): Promise<PublicOrderStatusResponse> => {
  if (!API_BASE_URL) {
    throw new Error('Missing VITE_API_BASE_URL');
  }

  const response = await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
    method: 'GET',
    headers: DEFAULT_HEADERS,
    // No credentials for public endpoint
  });

  const contentType = response.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Order not found');
    }

    if (isJson) {
      const errorPayload = await response.json().catch(() => null);
      const messageField =
        typeof errorPayload === 'object' &&
        errorPayload &&
        'message' in errorPayload
          ? (errorPayload as { message?: unknown }).message
          : undefined;

      if (typeof messageField === 'string' && messageField) {
        throw new Error(messageField);
      }

      if (
        Array.isArray(messageField) &&
        messageField.every((m) => typeof m === 'string')
      ) {
        throw new Error(messageField.join(', '));
      }

      throw new Error('Request failed');
    }

    const errorText = await response.text().catch(() => '');
    throw new Error(errorText || 'Request failed');
  }

  if (!isJson) {
    throw new Error('Invalid response format');
  }

  return response.json();
};
