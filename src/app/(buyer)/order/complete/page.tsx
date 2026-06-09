'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Container } from '@/components/layout/Container'
import { Header } from '@/components/layout/Header'
import { Spinner } from '@/components/ui/Spinner'
import { formatKRW } from '@/lib/utils'
import type { OrderCompleteResponse } from '@/types'

// Extended to include address fields for display
interface OrderCompleteDetail extends OrderCompleteResponse {
  address?: string
  address_detail?: string | null
}

function OrderCompleteContent() {
  const searchParams = useSearchParams()
  const paymentKey = searchParams.get('paymentKey') ?? ''
  const orderId = searchParams.get('orderId') ?? ''   // toss_order_id
  const amount = Number(searchParams.get('amount') ?? '0')

  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [order, setOrder] = useState<OrderCompleteDetail | null>(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!paymentKey || !orderId || !amount) {
      setStatus('error')
      setErrorMessage('결제 정보가 올바르지 않습니다.')
      return
    }

    async function confirmPayment() {
      try {
        const res = await fetch('/api/payment/confirm', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ paymentKey, orderId, amount }),
        })
        const data = await res.json()
        if (!res.ok) {
          // 409 = already confirmed — still fetch and show the order
          if (res.status !== 409) {
            setErrorMessage(data.error ?? '결제 확인에 실패했습니다.')
            setStatus('error')
            return
          }
        }

        // Fetch order detail for display
        const orderRes = await fetch(`/api/orders/${orderId}`)
        const orderData = await orderRes.json()
        if (orderRes.ok) {
          setOrder(orderData)
        }

        // Clear sessionStorage product info
        sessionStorage.removeItem('orderProduct')
        sessionStorage.removeItem('pendingOrder')

        setStatus('success')
      } catch {
        setErrorMessage('네트워크 오류가 발생했습니다.')
        setStatus('error')
      }
    }

    confirmPayment()
  }, [paymentKey, orderId, amount])

  async function handleCopyOrderId() {
    if (!order) return
    const shortId = order.toss_order_id.replace(/-/g, '').slice(0, 8).toUpperCase()
    try {
      await navigator.clipboard.writeText(shortId)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // fallback: select text
    }
  }

  if (status === 'loading') {
    return (
      <Container fullHeight>
        <div className="flex flex-col items-center justify-center min-h-screen gap-4">
          <Spinner size="lg" />
          <p className="text-sm text-gray-500">결제를 확인하는 중입니다...</p>
        </div>
      </Container>
    )
  }

  if (status === 'error') {
    return (
      <Container fullHeight>
        <div className="flex flex-col items-center justify-center min-h-screen px-4 gap-6">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          </div>
          <div className="text-center">
            <h1 className="text-xl font-bold text-gray-900">결제 확인 실패</h1>
            <p className="mt-2 text-sm text-gray-500">{errorMessage}</p>
            <p className="mt-2 text-xs text-gray-400">
              결제가 완료됐다면 고객센터로 문의해주세요.
            </p>
          </div>
          <Link
            href="/"
            className="w-full h-[52px] bg-gray-900 text-white text-base font-semibold rounded-xl flex items-center justify-center active:bg-gray-700 transition-colors"
          >
            홈으로 돌아가기
          </Link>
        </div>
      </Container>
    )
  }

  const shortOrderId = order
    ? order.toss_order_id.replace(/-/g, '').slice(0, 8).toUpperCase()
    : ''

  return (
    <Container fullHeight>
      <Header title="주문 완료" />

      <div className="min-h-screen bg-gray-50 pb-[calc(52px+env(safe-area-inset-bottom)+24px)]">
        {/* Success icon + title */}
        <div className="flex flex-col items-center pt-10 pb-6 px-4">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#10B981"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-gray-900 text-center mt-4">
            결제가 완료되었습니다
          </h1>
        </div>

        {/* Order info card */}
        {order && (
          <div className="mx-4 bg-white rounded-2xl border border-gray-100 p-5">
            {/* Order number row */}
            <div className="space-y-1 pb-4">
              <p className="text-sm text-gray-500">주문번호</p>
              <div className="flex items-center gap-2">
                <span className="font-mono text-base font-bold text-gray-900">
                  {shortOrderId}
                </span>
                <button
                  type="button"
                  onClick={handleCopyOrderId}
                  className="text-xs text-gray-500 border border-gray-200 rounded px-2 py-0.5 active:bg-gray-50 transition-colors"
                >
                  {copied ? '복사됨 ✓' : '복사'}
                </button>
              </div>
            </div>

            <div className="border-t border-gray-100" />

            {/* Product name */}
            <div className="space-y-1 py-4">
              <p className="text-sm text-gray-500">상품명</p>
              <p className="text-sm font-medium text-gray-900">{order.product_name}</p>
            </div>

            <div className="border-t border-gray-100" />

            {/* Amount */}
            <div className="space-y-1 py-4">
              <p className="text-sm text-gray-500">결제금액</p>
              <p className="text-lg font-bold text-gray-900">{formatKRW(order.total_amount)}</p>
            </div>

            {/* Address — shown if available */}
            {order.address && (
              <>
                <div className="border-t border-gray-100" />
                <div className="space-y-1 pt-4">
                  <p className="text-sm text-gray-500">배송지</p>
                  <p className="text-sm text-gray-700 leading-6">{order.buyer_name}</p>
                  <p className="text-sm text-gray-700 leading-6">{order.address}</p>
                  {order.address_detail && (
                    <p className="text-sm text-gray-700 leading-6">{order.address_detail}</p>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* Helper text */}
        <p className="text-[13px] text-gray-400 text-center mt-4 px-4">
          주문 정보를 저장해두시면 배송 조회 시 유용합니다.
        </p>
      </div>

      {/* Fixed bottom button */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] z-20">
        <Link
          href="/"
          className="block w-full h-[52px] bg-gray-900 text-white text-base font-semibold rounded-xl flex items-center justify-center active:bg-gray-700 transition-colors"
        >
          쇼핑 계속하기
        </Link>
      </div>

      {/* Copy toast */}
      {copied && (
        <div className="fixed bottom-[calc(env(safe-area-inset-bottom)+80px)] left-4 right-4 bg-gray-900 text-white text-sm font-medium text-center py-3 px-4 rounded-xl shadow-lg z-50 animate-fade-in">
          복사되었습니다
        </div>
      )}
    </Container>
  )
}

export default function OrderCompletePage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <Spinner size="lg" />
        </div>
      }
    >
      <OrderCompleteContent />
    </Suspense>
  )
}
