export type MockPaymentIntent = {
  id: string;
  status: "mock_authorized" | "mock_captured" | "mock_refunded";
  amountCents: number;
};

// Mock-only payment helper. Do not import Stripe or create real PaymentIntents here yet.
// TODO: Host checkout will eventually create Stripe PaymentIntents with Connect application fees.
// TODO: Platform fee should be calculated and persisted before confirming payment.
// TODO: Refund/cancellation logic should map cancellation policy to Stripe refund behavior.
// TODO: Payment dispute handling should listen for and persist Stripe dispute webhook state.
export function createMockPaymentIntent(amountCents: number): MockPaymentIntent {
  return {
    id: `mock_pi_${Date.now()}`,
    status: "mock_authorized",
    amountCents,
  };
}
