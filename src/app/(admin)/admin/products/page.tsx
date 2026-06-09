import { prisma } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { MobileNav, adminNavItems } from '@/components/layout/MobileNav'
import type { Product } from '@/types'
import { ProductListClient } from './ProductListClient'

export const revalidate = 0

export default async function AdminProductsPage() {
  const session = await getSession()
  if (!session.adminId) redirect('/admin/login')

  let items: Product[] = []

  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
    })

    items = products.map((p) => ({
      id: p.id,
      name: p.name,
      price: p.price,
      description: p.description,
      image_url: p.imageUrl,
      is_active: p.isActive,
      stock: p.stock,
      created_at: p.createdAt.toISOString(),
      updated_at: p.updatedAt.toISOString(),
    }))
  } catch (err) {
    console.error('Failed to fetch products:', err)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white border-b border-gray-200 px-4 h-14 flex items-center justify-between">
        <span className="text-lg font-bold text-gray-900">상품 관리</span>
        <form action="/api/admin/auth/logout" method="POST">
          <button
            type="submit"
            className="text-sm text-gray-500 hover:text-gray-700 min-h-[44px] flex items-center px-2"
          >
            로그아웃
          </button>
        </form>
      </header>

      {/* Content */}
      <main className="px-4 py-4 max-w-2xl mx-auto pb-24">
        {/* Action bar */}
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm text-gray-500">총 {items.length}개 상품</span>
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-1.5 min-h-[44px] rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 active:bg-indigo-800 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
              <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
            </svg>
            새 상품 등록
          </Link>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="text-5xl mb-4">📦</div>
            <p className="text-base font-semibold text-gray-700 mb-2">등록된 상품이 없습니다.</p>
            <p className="text-sm text-gray-500 mb-6">첫 상품을 등록하여 쇼핑몰을 시작하세요.</p>
            <Link
              href="/admin/products/new"
              className="min-h-[44px] rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
            >
              첫 상품 등록하기
            </Link>
          </div>
        ) : (
          <ProductListClient initialProducts={items} />
        )}
      </main>

      <MobileNav items={adminNavItems} />
    </div>
  )
}
