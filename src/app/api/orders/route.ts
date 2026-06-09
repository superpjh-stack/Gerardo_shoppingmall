import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import type { CreateOrderInput } from '@/types'

export async function POST(request: NextRequest) {
  try {
    const body: CreateOrderInput = await request.json()
    const {
      product_id,
      quantity,
      buyer_name,
      buyer_phone,
      address,
      address_detail,
      toss_order_id,
    } = body

    if (!product_id || !quantity || !buyer_name || !buyer_phone || !address || !toss_order_id) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // 1. Check product exists and has sufficient stock
    const product = await prisma.product.findFirst({
      where: { id: product_id, isActive: true },
      select: { id: true, name: true, price: true, stock: true },
    })

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    if (product.stock < quantity) {
      return NextResponse.json({ error: 'Out of stock' }, { status: 400 })
    }

    // 2. Check for duplicate toss_order_id
    const existing = await prisma.order.findUnique({ where: { tossOrderId: toss_order_id } })
    if (existing) {
      return NextResponse.json({ error: 'Duplicate order' }, { status: 409 })
    }

    // 3. Create order with pending status
    const order = await prisma.order.create({
      data: {
        productId: product_id,
        quantity,
        buyerName: buyer_name,
        buyerPhone: buyer_phone,
        address,
        addressDetail: address_detail ?? null,
        totalAmount: product.price * quantity,
        status: 'pending',
        tossOrderId: toss_order_id,
      },
      select: { id: true, tossOrderId: true, totalAmount: true },
    })

    return NextResponse.json(
      {
        order_id: order.id,
        toss_order_id: order.tossOrderId,
        total_amount: order.totalAmount,
        order_name: product.name,
      },
      { status: 201 },
    )
  } catch (err) {
    console.error('Create order error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
