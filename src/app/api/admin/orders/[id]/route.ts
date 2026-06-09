import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getSession } from '@/lib/auth'
import type { UpdateOrderInput, OrderStatus } from '@/types'

const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ['paid', 'cancelled'],
  paid: ['shipped', 'cancelled'],
  shipped: ['done'],
  done: [],
  cancelled: [],
}

async function requireAdmin() {
  const session = await getSession()
  return session.adminId ? session : null
}

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const admin = await requireAdmin()
    if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: { product: { select: { name: true } } },
    })

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    return NextResponse.json({
      id: order.id,
      product_id: order.productId,
      quantity: order.quantity,
      buyer_name: order.buyerName,
      buyer_phone: order.buyerPhone,
      address: order.address,
      address_detail: order.addressDetail,
      total_amount: order.totalAmount,
      status: order.status,
      tracking_number: order.trackingNumber,
      payment_key: order.paymentKey,
      toss_order_id: order.tossOrderId,
      paid_at: order.paidAt?.toISOString() ?? null,
      created_at: order.createdAt.toISOString(),
      updated_at: order.updatedAt.toISOString(),
      product_name: order.product.name,
    })
  } catch (err) {
    console.error('Get admin order error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const admin = await requireAdmin()
    if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body: UpdateOrderInput = await request.json()

    // Validate status transition
    if (body.status) {
      const current = await prisma.order.findUnique({
        where: { id: params.id },
        select: { status: true },
      })

      if (current) {
        const allowed = VALID_TRANSITIONS[current.status as OrderStatus] ?? []
        if (!allowed.includes(body.status)) {
          return NextResponse.json(
            { error: `Invalid status transition: ${current.status} → ${body.status}` },
            { status: 400 },
          )
        }
      }
    }

    const order = await prisma.order.update({
      where: { id: params.id },
      data: {
        ...(body.tracking_number !== undefined && { trackingNumber: body.tracking_number }),
        ...(body.status !== undefined && { status: body.status }),
      },
      include: { product: { select: { name: true } } },
    })

    return NextResponse.json({
      id: order.id,
      product_id: order.productId,
      quantity: order.quantity,
      buyer_name: order.buyerName,
      buyer_phone: order.buyerPhone,
      address: order.address,
      address_detail: order.addressDetail,
      total_amount: order.totalAmount,
      status: order.status,
      tracking_number: order.trackingNumber,
      payment_key: order.paymentKey,
      toss_order_id: order.tossOrderId,
      paid_at: order.paidAt?.toISOString() ?? null,
      created_at: order.createdAt.toISOString(),
      updated_at: order.updatedAt.toISOString(),
      product_name: order.product.name,
    })
  } catch (err) {
    console.error('Update order error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
