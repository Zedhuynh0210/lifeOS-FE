import apiClient from "@/lib/axios";
import {
  mapPaymentPlansResponse,
  normalizePlanTierCode,
  toRecord,
} from "@/services/payment-mappers";
import {
  mapMySubscriptionResponse,
  mapPaymentHistoryResponse,
  mapPaymentTransaction,
} from "@/services/subscription-mapper";
import type {
  CheckoutPaymentPayload,
  CheckoutPaymentResult,
  MySubscriptionData,
  PaymentHistoryPageResult,
  PaymentPlansData,
  PaymentStatusResult,
} from "@/types/payment";

interface RawEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

export { normalizePlanTierCode };

export const paymentService = {
  async getPlans(): Promise<PaymentPlansData> {
    const response = await apiClient.get<RawEnvelope<unknown>>(
      "payments/plans"
    );
    const payload = response.data;
    if (payload?.success === false) {
      throw new Error(payload.message || "Failed to load pricing plans");
    }

    return mapPaymentPlansResponse(payload?.data ?? payload);
  },

  async getMySubscription(): Promise<MySubscriptionData> {
    const response = await apiClient.get<RawEnvelope<unknown>>(
      "payments/my-subscription"
    );
    const payload = response.data;
    if (payload?.success === false) {
      throw new Error(
        payload.message || "Failed to load current subscription"
      );
    }

    return mapMySubscriptionResponse(payload?.data ?? payload);
  },

  async createCheckout(
    body: CheckoutPaymentPayload
  ): Promise<CheckoutPaymentResult> {
    const response = await apiClient.post<RawEnvelope<unknown>>(
      "payments/checkout",
      body
    );
    const payload = response.data;
    if (payload?.success === false) {
      throw new Error(payload.message || "Failed to create checkout session");
    }

    const raw = toRecord(payload?.data ?? payload) ?? {};
    const checkoutUrl =
      typeof raw.checkoutUrl === "string" ? raw.checkoutUrl.trim() : "";
    if (!checkoutUrl) {
      throw new Error("Server did not return a PayOS checkout URL.");
    }

    return {
      orderCode:
        typeof raw.orderCode === "number" || typeof raw.orderCode === "string"
          ? raw.orderCode
          : "",
      amount: typeof raw.amount === "number" ? raw.amount : Number(raw.amount ?? 0),
      provider: typeof raw.provider === "string" ? raw.provider : "PAYOS",
      checkoutUrl,
      qrCode: typeof raw.qrCode === "string" ? raw.qrCode : undefined,
      accountNumber:
        typeof raw.accountNumber === "string" ? raw.accountNumber : undefined,
      accountName:
        typeof raw.accountName === "string" ? raw.accountName : undefined,
      bin: typeof raw.bin === "string" ? raw.bin : undefined,
    };
  },

  async getPaymentStatus(
    orderCode: string | number
  ): Promise<PaymentStatusResult> {
    const response = await apiClient.get<RawEnvelope<unknown>>(
      `payments/status/${encodeURIComponent(String(orderCode))}`
    );
    const payload = response.data;
    if (payload?.success === false) {
      throw new Error(payload.message || "Failed to verify payment status");
    }

    const raw = toRecord(payload?.data ?? payload) ?? {};
    const transaction = mapPaymentTransaction(raw.transaction, orderCode);
    const subscription = raw.subscription
      ? mapMySubscriptionResponse(raw.subscription)
      : null;

    return { transaction, subscription };
  },

  async getPaymentHistory(
    page = 1,
    limit = 20
  ): Promise<PaymentHistoryPageResult> {
    const response = await apiClient.get<RawEnvelope<unknown>>(
      "payments/history",
      { params: { page, limit } }
    );
    const payload = response.data;
    if (payload?.success === false) {
      throw new Error(payload.message || "Failed to load payment history");
    }

    return mapPaymentHistoryResponse(payload, page, limit);
  },

  async cancelPayment(orderCode: string | number): Promise<void> {
    const response = await apiClient.post<RawEnvelope<unknown>>(
      `payments/cancel/${encodeURIComponent(String(orderCode))}`
    );
    if (response.data?.success === false) {
      throw new Error(response.data.message || "Failed to cancel payment");
    }
  },
};
