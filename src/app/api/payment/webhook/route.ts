import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { verifyTossWebhookSignature } from '@/lib/toss/config'
import type { TossWebhookPayload } from '@/lib/toss/config'

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text()
    const signature = request.headers.get('TossPayments-Signature') ?? ''

    // 1. Verify HMAC-SHA256 signature
    const isValid = await verifyTossWebhookSignature(rawBody, signature)
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    const payload: TossWebhookPayload = JSON.parse(rawBody)
    const { eventType, data } = payload

    // 2. Only handle payment status changes
    if (eventType !== 'PAYMENT_STATUS_CHANGED') {
      return NextResponse.json({ received: true })
    }

    if (data.status === 'DONE') {
      // Idempotent: check current status first
      const order = await prisma.order.findUnique({
        where: { tossOrderId: data.orderId },
        select: { id: true, status: true, productId: true, quantity: true },
      })

      if (!order || order.status !== 'pending') {
        // Already processed — return 200 to acknowledge
        return NextResponse.json({ received: true })
      }

      // Update order and deduct stock atomically
      await prisma.$transaction([
        prisma.order.update({
          where: { tossOrderId: data.orderId },
          data: {
            status: 'paid',
            paymentKey: data.paymentKey,
            paidAt: new Date(),
          },
        }),
        prisma.product.update({
          where: { id: order.productId },
          data: { stock: { decrement: order.quantity } },
        }),
      ])
    } else if (data.status === 'CANCELED') {
      await prisma.order.updateMany({
        where: { tossOrderId: data.orderId, status: 'pending' },
        data: { status: 'cancelled' },
      })
    }

    return NextResponse.json({ received: true })
  } catch (err) {
    console.error('Webhook error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
