import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(
  _request: NextRequest,
  { params }: { params: { tossOrderId: string } },
) {
  try {
    const { tossOrderId } = params

    const order = await prisma.order.findUnique({
      where: { tossOrderId },
      include: { product: { select: { name: true } } },
    })

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    return NextResponse.json({
      order_id: order.id,
      toss_order_id: order.tossOrderId,
      buyer_name: order.buyerName,
      product_name: order.product.name,
      quantity: order.quantity,
      total_amount: order.totalAmount,
      status: order.status,
      paid_at: order.paidAt?.toISOString() ?? null,
    })
  } catch (err) {
    console.error('Get order error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
