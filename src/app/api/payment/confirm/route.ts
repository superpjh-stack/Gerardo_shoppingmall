import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { confirmTossPayment, TossPaymentError } from '@/lib/toss/config'
import type { ConfirmPaymentRequest } from '@/types'

export async function POST(request: NextRequest) {
  try {
    const body: ConfirmPaymentRequest = await request.json()
    const { paymentKey, orderId, amount } = body

    // Basic field validation
    if (!paymentKey || !orderId || !amount || typeof amount !== 'number') {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // 1. Fetch order by toss_order_id — any status so we can detect already-paid
    const order = await prisma.order.findUnique({
      where: { tossOrderId: orderId },
      select: { id: true, totalAmount: true, status: true, productId: true, quantity: true },
    })

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    // 2. Duplicate orderId guard — already processed
    if (order.status !== 'pending') {
      return NextResponse.json(
        { error: 'Already paid', order_id: order.id, status: order.status },
        { status: 409 },
      )
    }

    // 3. Amount integrity check (prevents client-side tampering)
    if (order.totalAmount !== amount) {
      return NextResponse.json({ error: 'Amount mismatch' }, { status: 400 })
    }

    // 4. Call TossPayments /v1/payments/confirm
    const tossResult = await confirmTossPayment({ paymentKey, orderId, amount })

    // 5. Update order to 'paid' + deduct stock atomically via Prisma transaction
    await prisma.$transaction([
      prisma.order.update({
        where: { tossOrderId: orderId, status: 'pending' },
        data: {
          status: 'paid',
          paymentKey: paymentKey,
          paidAt: new Date(tossResult.approvedAt),
        },
      }),
      prisma.product.update({
        where: { id: order.productId },
        data: { stock: { decrement: order.quantity } },
      }),
    ])

    return NextResponse.json({
      success: true,
      order_id: order.id,
      toss_order_id: orderId,
      payment_key: paymentKey,
      status: 'paid',
    })
  } catch (err) {
    if (err instanceof TossPaymentError) {
      return NextResponse.json(
        { error: err.message, toss_code: err.code },
        { status: 502 },
      )
    }
    console.error('Payment confirm error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
