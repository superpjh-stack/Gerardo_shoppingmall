import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getSession } from '@/lib/auth'
import type { CreateProductInput } from '@/types'

export async function POST(request: NextRequest) {
  try {
    // Auth check
    const session = await getSession()
    if (!session.adminId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body: CreateProductInput = await request.json()
    const { name, price, description, stock, image_url } = body

    if (!name || !price) {
      return NextResponse.json(
        { error: 'Validation error', details: { name: 'required', price: 'required' } },
        { status: 400 },
      )
    }

    if (typeof price !== 'number' || price <= 0) {
      return NextResponse.json(
        { error: 'Validation error', details: { price: 'must be a positive number' } },
        { status: 400 },
      )
    }

    const data = await prisma.product.create({
      data: {
        name,
        price,
        description: description ?? null,
        stock: stock ?? 999,
        imageUrl: image_url ?? null,
        isActive: true,
      },
    })

    return NextResponse.json(
      {
        id: data.id,
        name: data.name,
        price: data.price,
        description: data.description,
        image_url: data.imageUrl,
        is_active: data.isActive,
        stock: data.stock,
        created_at: data.createdAt.toISOString(),
        updated_at: data.updatedAt.toISOString(),
      },
      { status: 201 },
    )
  } catch (err) {
    console.error('Create product error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
