'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

const CATEGORIES = [
  { name: '전체상품', href: '/' },
  { name: '스킨케어', href: '/?category=skincare' },
  { name: '메이크업', href: '/?category=makeup' },
  { name: '헤어/바디', href: '/?category=hair' },
  { name: '향수', href: '/?category=perfume' },
  { name: '선물세트', href: '/?category=gift' },
  { name: '세일', href: '/?category=sale' },
  { name: '신상품', href: '/?category=new' },
]

export function ShopHeader() {
  const [query, setQuery] = useState('')
  const router = useRouter()

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (query.trim()) router.push(`/?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <header className="sticky top-0 z-50 bg-white shadow-md">
      {/* Top utility bar */}
      <div className="bg-gray-900 text-gray-400 text-xs">
        <div className="max-w-6xl mx-auto px-4 py-1.5 flex justify-between items-center">
          <span className="text-gray-300">🚚 3만원 이상 무료배송 | 당일출고 가능</span>
          <div className="flex items-center gap-3">
            <Link href="#" className="hover:text-white transition-colors">공지사항</Link>
            <span className="text-gray-600">|</span>
            <Link href="#" className="hover:text-white transition-colors">고객센터</Link>
            <span className="text-gray-600">|</span>
            <Link href="/admin/login" className="hover:text-white transition-colors">운영자</Link>
          </div>
        </div>
      </div>

      {/* Main header */}
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-6">
        {/* Logo */}
        <Link href="/" className="flex-shrink-0 group">
          <div className="text-[26px] font-extrabold tracking-tight leading-none">
            <span className="text-rose-500">G</span>
            <span className="text-gray-900">erardo</span>
          </div>
          <div className="text-[9px] font-semibold tracking-[0.3em] text-gray-400 mt-0.5 uppercase">
            Shopping Mall
          </div>
        </Link>

        {/* Search bar */}
        <form onSubmit={handleSearch} className="flex-1 max-w-2xl">
          <div className="flex border-2 border-rose-500 rounded-full overflow-hidden focus-within:border-rose-600 transition-colors">
            <input
              type="text"
              placeholder="찾으시는 상품을 검색하세요"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 px-5 py-2.5 text-sm text-gray-800 outline-none bg-transparent placeholder-gray-400"
            />
            <button
              type="submit"
              className="bg-rose-500 hover:bg-rose-600 px-5 text-white transition-colors flex items-center gap-1.5"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <span className="text-sm font-medium">검색</span>
            </button>
          </div>
        </form>

        {/* Right icons */}
        <div className="flex items-center gap-5 flex-shrink-0">
          <button className="flex flex-col items-center text-gray-500 hover:text-rose-500 transition-colors group">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="group-hover:fill-rose-100 transition-colors">
              <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
            </svg>
            <span className="text-[10px] mt-0.5 font-medium">찜목록</span>
          </button>

          <button className="flex flex-col items-center text-gray-500 hover:text-rose-500 transition-colors group relative">
            <div className="relative">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 01-8 0" />
              </svg>
            </div>
            <span className="text-[10px] mt-0.5 font-medium">장바구니</span>
          </button>

          <button className="flex flex-col items-center text-gray-500 hover:text-rose-500 transition-colors">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <span className="text-[10px] mt-0.5 font-medium">마이페이지</span>
          </button>
        </div>
      </div>

      {/* Category navigation */}
      <nav className="border-t border-gray-100 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <ul className="flex overflow-x-auto scrollbar-hide">
            {CATEGORIES.map((cat) => (
              <li key={cat.name} className="flex-shrink-0">
                <Link
                  href={cat.href}
                  className="block px-5 py-3 text-sm font-medium text-gray-600 hover:text-rose-500 hover:bg-rose-50 transition-colors relative group"
                >
                  {cat.name}
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-rose-500 scale-x-0 group-hover:scale-x-100 transition-transform" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </header>
  )
}
