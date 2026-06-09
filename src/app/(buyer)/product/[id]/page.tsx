import { prisma } from '@/lib/db'
import { notFound } from 'next/navigation'
import { Container } from '@/components/layout/Container'
import { Header, BackButton } from '@/components/layout/Header'
import { formatKRW } from '@/lib/utils'
import type { Product } from '@/types'
import Image from 'next/image'
import Link from 'next/link'
import { BuyButton } from './BuyButton'

interface Props {
  params: { id: string }
}

export default async function ProductDetailPage({ params }: Props) {
  const raw = await prisma.product.findFirst({
    where: { id: params.id, isActive: true },
  })

  if (!raw) {
    notFound()
  }

  const product: Product = {
    id: raw.id,
    name: raw.name,
    price: raw.price,
    description: raw.description,
    image_url: raw.imageUrl,
    is_active: raw.isActive,
    stock: raw.stock,
    created_at: raw.createdAt.toISOString(),
    updated_at: raw.updatedAt.toISOString(),
  }

  const outOfStock = product.stock === 0

  return (
    <Container fullHeight>
      <Header
        left={
          <Link href="/">
            <BackButton />
          </Link>
        }
        title="상품 상세"
      />

      {/* Scrollable content — padded bottom so fixed button doesn't overlap */}
      <main className="pb-[calc(52px+env(safe-area-inset-bottom)+24px)]">
        {/* Product image — full width 1:1 */}
        <div className="relative w-full aspect-square bg-gray-100">
          {product.image_url ? (
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 480px) 100vw, 480px"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-300">
              <svg
                width="64"
                height="64"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="M21 15l-5-5L5 21" />
              </svg>
            </div>
          )}
        </div>

        {/* Product info */}
        <div className="bg-white px-4 pt-5 pb-4">
          <h1 className="text-xl font-bold text-gray-900 leading-tight">{product.name}</h1>
          <p className="text-[22px] font-bold text-gray-900 mt-2">{formatKRW(product.price)}</p>

          {product.description && (
            <>
              <div className="border-t border-gray-100 my-4" />
              <p className="text-base leading-relaxed text-gray-600 whitespace-pre-line">
                {product.description}
              </p>
            </>
          )}

          {outOfStock && (
            <p className="mt-4 text-sm font-semibold text-red-500">
              현재 품절된 상품입니다.
            </p>
          )}
        </div>
      </main>

      {/* Fixed bottom CTA — client component handles sessionStorage save */}
      <BuyButton
        productId={product.id}
        productName={product.name}
        price={product.price}
        imageUrl={product.image_url}
        outOfStock={outOfStock}
      />
    </Container>
  )
}
