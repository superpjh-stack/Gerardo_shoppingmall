/**
 * TossPayments server-side configuration and utilities.
 * All functions here are SERVER ONLY — they use TOSS_SECRET_KEY.
 */

/** Base URL for TossPayments REST API */
export const TOSS_API_BASE = 'https://api.tosspayments.com'

/**
 * Build the Basic Auth header value for TossPayments API calls.
 * Authorization: Basic base64(secretKey + ":")
 */
export function getTossAuthHeader(): string {
  const secretKey = process.env.TOSS_SECRET_KEY
  if (!secretKey) {
    throw new Error('TOSS_SECRET_KEY environment variable is not set')
  }
  const encoded = Buffer.from(`${secretKey}:`).toString('base64')
  return `Basic ${encoded}`
}

/**
 * Call TossPayments /v1/payments/confirm to finalize a payment.
 * Should only be called from a Route Handler after validating the order.
 */
export async function confirmTossPayment(params: {
  paymentKey: string
  orderId: string
  amount: number
}) {
  const response = await fetch(`${TOSS_API_BASE}/v1/payments/confirm`, {
    method: 'POST',
    headers: {
      Authorization: getTossAuthHeader(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new TossPaymentError(
      data.message ?? 'TossPayments API error',
      data.code ?? 'UNKNOWN',
      response.status,
    )
  }

  return data as TossPaymentConfirmResponse
}

/**
 * Verify TossPayments webhook signature.
 * HMAC-SHA256(requestBody, TOSS_SECRET_KEY) must equal the header value.
 */
export async function verifyTossWebhookSignature(
  rawBody: string,
  signature: string,
): Promise<boolean> {
  const secretKey = process.env.TOSS_SECRET_KEY
  if (!secretKey) return false

  const encoder = new TextEncoder()
  const keyData = encoder.encode(secretKey)
  const messageData = encoder.encode(rawBody)

  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )

  const signatureBuffer = await crypto.subtle.sign('HMAC', cryptoKey, messageData)
  const computed = Buffer.from(signatureBuffer).toString('base64')

  return computed === signature
}

// ------------------------------------------------------------
// Types
// ------------------------------------------------------------

export class TossPaymentError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly httpStatus: number,
  ) {
    super(message)
    this.name = 'TossPaymentError'
  }
}

export interface TossPaymentConfirmResponse {
  paymentKey: string
  orderId: string
  status: 'DONE' | 'CANCELED' | 'PARTIAL_CANCELED' | 'ABORTED' | 'EXPIRED'
  totalAmount: number
  method: string
  approvedAt: string
  [key: string]: unknown
}

export interface TossWebhookPayload {
  eventType: string
  createdAt: string
  data: {
    paymentKey: string
    orderId: string
    status: string
    totalAmount: number
  }
}
