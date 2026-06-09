'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'

const SLIDES = [
  {
    id: 1,
    bg: 'from-rose-600 via-pink-500 to-orange-400',
    badge: 'NEW SEASON',
    badgeColor: 'bg-white/20 text-white',
    title: '2026 여름\n신상품 출시',
    sub: '트렌디한 여름 컬렉션을 지금 만나보세요',
    cta: '지금 쇼핑하기',
    href: '/',
    align: 'left',
    emoji: '🌸',
  },
  {
    id: 2,
    bg: 'from-indigo-800 via-violet-700 to-purple-600',
    badge: 'SPECIAL SALE',
    badgeColor: 'bg-yellow-400/90 text-gray-900',
    title: '여름 특가\n최대 50% 할인',
    sub: '한정 수량, 지금 바로 구매하지 않으면 후회해요',
    cta: '할인 상품 보기',
    href: '/',
    align: 'center',
    emoji: '⚡',
  },
  {
    id: 3,
    bg: 'from-emerald-700 via-teal-600 to-cyan-500',
    badge: 'FREE SHIPPING',
    badgeColor: 'bg-white/20 text-white',
    title: '전 상품\n무료배송 혜택',
    sub: '3만원 이상 구매 시 전국 무료배송 적용',
    cta: '전체 상품 보기',
    href: '/',
    align: 'right',
    emoji: '🚚',
  },
]

export function HeroBanner() {
  const [current, setCurrent] = useState(0)
  const [paused, setPaused] = useState(false)

  const next = useCallback(() => setCurrent((c) => (c + 1) % SLIDES.length), [])
  const prev = () => setCurrent((c) => (c - 1 + SLIDES.length) % SLIDES.length)

  useEffect(() => {
    if (paused) return
    const timer = setInterval(next, 4000)
    return () => clearInterval(timer)
  }, [paused, next])

  const slide = SLIDES[current]

  return (
    <div
      className="relative overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Slide */}
      <div className={`bg-gradient-to-r ${slide.bg} transition-all duration-700`}>
        <div className="max-w-6xl mx-auto px-8 py-16 md:py-24 flex items-center min-h-[320px] md:min-h-[420px]">
          <div className={`flex-1 ${slide.align === 'center' ? 'text-center mx-auto' : slide.align === 'right' ? 'ml-auto text-right' : 'text-left'}`}>
            {/* Badge */}
            <span className={`inline-block text-xs font-bold tracking-widest px-3 py-1 rounded-full mb-4 ${slide.badgeColor}`}>
              {slide.badge}
            </span>

            {/* Big emoji */}
            <div className="text-5xl mb-4">{slide.emoji}</div>

            {/* Title */}
            <h2 className="text-3xl md:text-5xl font-extrabold text-white leading-tight mb-4 whitespace-pre-line drop-shadow-lg">
              {slide.title}
            </h2>

            {/* Subtitle */}
            <p className="text-white/80 text-sm md:text-base mb-8 max-w-sm leading-relaxed">
              {slide.sub}
            </p>

            {/* CTA button */}
            <Link
              href={slide.href}
              className="inline-flex items-center gap-2 bg-white text-gray-900 font-bold px-7 py-3.5 rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 text-sm"
            >
              {slide.cta}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
          </div>
        </div>
      </div>

      {/* Prev / Next buttons */}
      <button
        onClick={prev}
        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 hover:bg-white/40 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-colors"
        aria-label="이전"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>
      <button
        onClick={next}
        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 hover:bg-white/40 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-colors"
        aria-label="다음"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>

      {/* Dot indicators */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`transition-all duration-300 rounded-full ${
              i === current ? 'w-6 h-2 bg-white' : 'w-2 h-2 bg-white/50 hover:bg-white/80'
            }`}
            aria-label={`슬라이드 ${i + 1}`}
          />
        ))}
      </div>

      {/* Slide counter */}
      <div className="absolute top-4 right-4 bg-black/30 backdrop-blur-sm text-white text-xs px-2.5 py-1 rounded-full font-medium">
        {current + 1} / {SLIDES.length}
      </div>
    </div>
  )
}
