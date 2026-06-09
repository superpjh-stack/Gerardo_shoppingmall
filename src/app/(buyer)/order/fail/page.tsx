'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Container } from '@/components/layout/Container'
import { Button } from '@/components/ui/Button'

function OrderFailContent() {
  const searchParams = useSearchParams()
  const code = searchParams.get('code') ?? ''
  const message = searchParams.get('message') ?? '결제에 실패했습니다.'
  const orderId = searchParams.get('orderId') ?? ''

  return (
    <Container fullHeight>
      <div className="flex flex-col items-center justify-center min-h-screen px-4 gap-6">
        {/* Fail icon */}
        <div className="w-16 h-16 rounded-full bg-yellow-100 flex items-center justify-center">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>

        <div className="text-center">
          <h1 className="text-xl font-bold text-gray-900">결제가 취소되었습니다</h1>
          <p className="mt-2 text-sm text-gray-500">{message}</p>
          {code && <p className="mt-1 text-xs text-gray-400">오류 코드: {code}</p>}
        </div>

        <div className="w-full flex flex-col gap-3">
          {orderId && (
            <Link href={`/payment?tossOrderId=${orderId}`}>
              <Button size="full">다시 결제하기</Button>
            </Link>
          )}
          <Link href="/">
            <Button variant="secondary" size="full">홈으로 돌아가기</Button>
          </Link>
        </div>
      </div>
    </Container>
  )
}

export default function OrderFailPage() {
  return (
    <Suspense fallback={null}>
      <OrderFailContent />
    </Suspense>
  )
}
