import { prisma } from '@/lib/db'
import { ShopHeader } from '@/components/layout/ShopHeader'
import { ShopFooter } from '@/components/layout/ShopFooter'
import { HeroBanner } from '@/components/home/HeroBanner'
import { formatKRW } from '@/lib/utils'
import type { ProductSummary } from '@/types'
import Image from 'next/image'
import Link from 'next/link'

export const revalidate = 60

const QUICK_CATEGORIES = [
  { icon: '🛍️', label: '전체상품', href: '/' },
  { icon: '✨', label: '스킨케어', href: '/?category=skincare' },
  { icon: '💄', label: '메이크업', href: '/?category=makeup' },
  { icon: '🧴', label: '헤어/바디', href: '/?category=hair' },
  { icon: '🌹', label: '향수', href: '/?category=perfume' },
  { icon: '🎁', label: '선물세트', href: '/?category=gift' },
  { icon: '🔥', label: '세일', href: '/?category=sale' },
  { icon: '🆕', label: '신상품', href: '/?category=new' },
]

const EVENT_BANNERS = [
  {
    bg: 'from-amber-500 to-orange-400',
    tag: '이벤트',
    title: '오늘만 반값!',
    desc: '24시간 한정 특가 행사',
    emoji: '⏰',
    href: '/',
  },
  {
    bg: 'from-sky-500 to-blue-600',
    tag: '신규회원',
    title: '첫 구매 10% 쿠폰',
    desc: '회원가입하고 혜택 받기',
    emoji: '🎟️',
    href: '/',
  },
  {
    bg: 'from-violet-500 to-purple-700',
    tag: '적립금',
    title: '구매 시 5% 적립',
    desc: '모든 상품 적립금 적용',
    emoji: '💰',
    href: '/',
  },
  {
    bg: 'from-rose-500 to-pink-600',
    tag: '무료배송',
    title: '3만원 이상 무료배송',
    desc: '오늘 주문 내일 도착',
    emoji: '🚚',
    href: '/',
  },
]

function ProductCard({ product }: { product: ProductSummary }) {
  const isSoldOut = product.stock === 0
  const card = (
    <article className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200 group">
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
            <span className="text-4xl">🛍️</span>
          </div>
        )}
        {isSoldOut && (
          <div className="absolute inset-0 bg-gray-900/60 flex items-center justify-center">
            <span className="text-white text-xs font-bold tracking-widest bg-gray-900/80 px-3 py-1 rounded-full">
              품절
            </span>
          </div>
        )}
        {!isSoldOut && product.stock <= 10 && (
          <span className="absolute top-2 left-2 bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            잔여 {product.stock}개
          </span>
        )}
      </div>
      <div className="p-3.5">
        <p className="text-sm text-gray-800 font-medium line-clamp-2 leading-snug mb-2">
          {product.name}
        </p>
        <p className="text-base font-bold text-gray-900">
          {formatKRW(product.price)}
        </p>
        <p className="text-[11px] text-gray-400 mt-0.5">무료배송</p>
      </div>
    </article>
  )

  return isSoldOut ? (
    <div className="cursor-default opacity-70">{card}</div>
  ) : (
    <Link href={`/product/${product.id}`} className="block">{card}</Link>
  )
}

export default async function HomePage() {
  let products: ProductSummary[] = []

  try {
    const rows = await prisma.product.findMany({
      where: { isActive: true },
      select: { id: true, name: true, price: true, imageUrl: true, stock: true, isActive: true },
      orderBy: { createdAt: 'desc' },
    })
    products = rows.map((p) => ({
      id: p.id,
      name: p.name,
      price: p.price,
      image_url: p.imageUrl,
      stock: p.stock,
      is_active: p.isActive,
    }))
  } catch (err) {
    console.error('Failed to fetch products:', err)
  }

  const newArrivals = products.slice(0, 8)
  const bestProducts = products.slice(0, 4)

  return (
    <div className="min-h-screen bg-gray-50">
      <ShopHeader />

      <main>
        {/* ── Hero Banner ── */}
        <HeroBanner />

        {/* ── Quick Category Icons ── */}
        <section className="bg-white border-b border-gray-100">
          <div className="max-w-6xl mx-auto px-4 py-6">
            <ul className="grid grid-cols-4 md:grid-cols-8 gap-2">
              {QUICK_CATEGORIES.map((cat) => (
                <li key={cat.label}>
                  <Link
                    href={cat.href}
                    className="flex flex-col items-center gap-2 py-3 px-2 rounded-xl hover:bg-rose-50 transition-colors group"
                  >
                    <span className="text-3xl group-hover:scale-110 transition-transform duration-200">
                      {cat.icon}
                    </span>
                    <span className="text-xs font-medium text-gray-600 group-hover:text-rose-500 transition-colors">
                      {cat.label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Event / Promotion Banners ── */}
        <section className="max-w-6xl mx-auto px-4 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {EVENT_BANNERS.map((ev) => (
              <Link
                key={ev.title}
                href={ev.href}
                className={`bg-gradient-to-br ${ev.bg} rounded-2xl p-4 flex flex-col justify-between min-h-[120px] hover:scale-[1.02] transition-transform duration-200 shadow-sm hover:shadow-md`}
              >
                <div>
                  <span className="inline-block bg-white/25 text-white text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-full mb-2">
                    {ev.tag}
                  </span>
                  <p className="text-white font-bold text-sm leading-tight">{ev.title}</p>
                  <p className="text-white/75 text-xs mt-1">{ev.desc}</p>
                </div>
                <div className="text-right text-2xl mt-2">{ev.emoji}</div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── Best Products ── */}
        <section className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl font-bold text-gray-900">🏆 베스트 상품</h2>
              <p className="text-sm text-gray-500 mt-0.5">가장 많이 찾는 인기 상품</p>
            </div>
            <Link href="/" className="text-sm text-rose-500 font-medium hover:underline flex items-center gap-1">
              전체보기
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </Link>
          </div>

          {bestProducts.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {bestProducts.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </section>

        {/* ── Mid Banner ── */}
        <section className="max-w-6xl mx-auto px-4 py-4">
          <div className="bg-gradient-to-r from-gray-900 to-gray-700 rounded-2xl px-8 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <p className="text-rose-400 text-sm font-semibold tracking-wider mb-1">LIMITED OFFER</p>
              <h3 className="text-white text-2xl font-extrabold leading-tight">
                이번 주 신규 가입하면<br />
                <span className="text-yellow-400">5,000원</span> 즉시 지급!
              </h3>
            </div>
            <Link
              href="#"
              className="bg-rose-500 hover:bg-rose-600 text-white font-bold px-8 py-3.5 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 whitespace-nowrap flex-shrink-0"
            >
              혜택 받기 →
            </Link>
          </div>
        </section>

        {/* ── New Arrivals ── */}
        <section className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl font-bold text-gray-900">🆕 신상품</h2>
              <p className="text-sm text-gray-500 mt-0.5">새로 입고된 따끈따끈한 상품들</p>
            </div>
            <Link href="/" className="text-sm text-rose-500 font-medium hover:underline flex items-center gap-1">
              전체보기
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </Link>
          </div>

          {newArrivals.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {newArrivals.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </section>

        {/* ── Brand Story Banner ── */}
        <section className="max-w-6xl mx-auto px-4 py-6 pb-10">
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { icon: '🚚', title: '빠른 배송', desc: '주문 당일 출고\n익일 도착 보장' },
              { icon: '✅', title: '품질 보증', desc: '정품 인증 상품만\n엄선하여 판매' },
              { icon: '↩️', title: '편리한 반품', desc: '수령 후 7일 이내\n무료 반품 가능' },
            ].map((item) => (
              <div key={item.title} className="bg-white rounded-2xl p-6 flex items-start gap-4 shadow-sm">
                <span className="text-3xl flex-shrink-0">{item.icon}</span>
                <div>
                  <h4 className="font-bold text-gray-900 mb-1">{item.title}</h4>
                  <p className="text-sm text-gray-500 whitespace-pre-line leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <ShopFooter />
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-gray-400 bg-white rounded-2xl">
      <span className="text-5xl mb-3">🛒</span>
      <p className="text-sm">등록된 상품이 없습니다</p>
      <p className="text-xs text-gray-300 mt-1">관리자 페이지에서 상품을 등록해주세요</p>
    </div>
  )
}
