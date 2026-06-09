import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getSession } from '@/lib/auth'
import type { UpdateProductInput } from '@/types'

async function requireAdmin() {
  const session = await getSession()
  return session.adminId ? session : null
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const admin = await requireAdmin()
    if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body: UpdateProductInput = await request.json()

    const data = await prisma.product.update({
      where: { id: params.id },
      data: {
        ...(body.name !== undefined && { name: body.name }),
        ...(body.price !== undefined && { price: body.price }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.stock !== undefined && { stock: body.stock }),
        ...(body.is_active !== undefined && { isActive: body.is_active }),
        ...(body.image_url !== undefined && { imageUrl: body.image_url }),
      },
    })

    return NextResponse.json({
      id: data.id,
      name: data.name,
      price: data.price,
      description: data.description,
      image_url: data.imageUrl,
      is_active: data.isActive,
      stock: data.stock,
      created_at: data.createdAt.toISOString(),
      updated_at: data.updatedAt.toISOString(),
    })
  } catch (err: unknown) {
    console.error('Update product error:', err)
    if ((err as { code?: string }).code === 'P2025') {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const admin = await requireAdmin()
    if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Soft delete: set isActive = false
    await prisma.product.update({ where: { id: params.id }, data: { isActive: false } })
    return NextResponse.json({ message: 'Product deactivated' })
  } catch (err: unknown) {
    console.error('Delete product error:', err)
    if ((err as { code?: string }).code === 'P2025') {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
