import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from '@reduxjs/toolkit/query';
import type { PublicOrderStatusResponse } from '../../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string | undefined;

type EnvError = {
  status: 'ENV_ERROR';
  data: string;
};

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL ?? '',
  prepareHeaders: (headers) => {
    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    return headers;
  },
});

const baseQuery: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError | EnvError
> = async (args, api, extraOptions) => {
  if (!API_BASE_URL) {
    return {
      error: { status: 'ENV_ERROR', data: 'Missing VITE_API_BASE_URL' },
    };
  }

  return rawBaseQuery(args, api, extraOptions);
};

export const publicApi = createApi({
  reducerPath: 'publicApi',
  baseQuery,
  endpoints: (builder) => ({
    getPublicOrderStatus: builder.query<PublicOrderStatusResponse, number>({
      query: (orderId) => `/orders/${orderId}/status`,
    }),
  }),
});

export const { useGetPublicOrderStatusQuery } = publicApi;
