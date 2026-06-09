import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const product = await prisma.product.findFirst({
      where: { id: params.id, isActive: true },
    })

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    return NextResponse.json({
      id: product.id,
      name: product.name,
      price: product.price,
      description: product.description,
      image_url: product.imageUrl,
      is_active: product.isActive,
      stock: product.stock,
      created_at: product.createdAt.toISOString(),
      updated_at: product.updatedAt.toISOString(),
    })
  } catch (err) {
    console.error('Get product error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
