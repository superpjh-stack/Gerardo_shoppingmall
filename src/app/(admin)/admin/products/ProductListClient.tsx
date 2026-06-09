'use client'

import { useState } from 'react'
import Link from 'next/link'
import type { Product } from '@/types'
import { formatKRW } from '@/lib/utils'

interface Props {
  initialProducts: Product[]
}

export function ProductListClient({ initialProducts }: Props) {
  const [products, setProducts] = useState(initialProducts)
  const [toggling, setToggling] = useState<string | null>(null)

  async function handleToggle(product: Product) {
    if (toggling) return
    setToggling(product.id)

    // Optimistic update
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, is_active: !p.is_active } : p)),
    )

    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !product.is_active }),
      })
      if (!res.ok) {
        // Revert on failure
        setProducts((prev) =>
          prev.map((p) => (p.id === product.id ? { ...p, is_active: product.is_active } : p)),
        )
      }
    } catch {
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, is_active: product.is_active } : p)),
      )
    } finally {
      setToggling(null)
    }
  }

  return (
    <ul className="flex flex-col gap-3">
      {products.map((product) => (
        <li key={product.id}>
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-0 shadow-sm">
            <div className="flex items-center gap-3 p-3">
              {/* Thumbnail */}
              <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                {product.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <rect x="3" y="3" width="18" height="18" rx="2" />
                      <circle cx="8.5" cy="8.5" r="1.5" />
                      <path d="M21 15l-5-5L5 21" />
                    </svg>
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">{product.name}</p>
                <p className="text-sm text-gray-700 mt-0.5">{formatKRW(product.price)}</p>
                <p className="text-xs text-gray-500 mt-0.5">재고 {product.stock}개</p>
                <span
                  className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full ${
                    product.is_active
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {product.is_active ? '판매중' : '비활성'}
                </span>
              </div>

              {/* Actions */}
              <div className="flex flex-col items-end gap-2 flex-shrink-0">
                {/* Active toggle */}
                <button
                  onClick={() => handleToggle(product)}
                  disabled={toggling === product.id}
                  aria-label="상품 활성화/비활성화"
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 disabled:opacity-50 ${
                    product.is_active ? 'bg-indigo-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform duration-200 ${
                      product.is_active ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>

                {/* Edit link */}
                <Link
                  href={`/admin/products/${product.id}/edit`}
                  className="min-h-[36px] flex items-center text-xs font-medium text-indigo-600 hover:text-indigo-800 px-2"
                >
                  수정
                </Link>
              </div>
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}
