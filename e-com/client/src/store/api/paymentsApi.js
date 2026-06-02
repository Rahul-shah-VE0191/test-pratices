import { apiSlice } from './apiSlice';

export const paymentsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createRazorpayOrder: builder.mutation({
      query: (data) => ({ url: '/payments/create-order', method: 'POST', body: data }),
    }),
    verifyPayment: builder.mutation({
      query: (data) => ({ url: '/payments/verify', method: 'POST', body: data }),
    }),
  }),
});

export const { useCreateRazorpayOrderMutation, useVerifyPaymentMutation } = paymentsApi;
