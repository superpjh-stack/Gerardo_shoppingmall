'use client'

import { useEffect, useRef, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Image from 'next/image'
import { Container } from '@/components/layout/Container'
import { Header, BackButton } from '@/components/layout/Header'
import { Spinner } from '@/components/ui/Spinner'
import { formatKRW } from '@/lib/utils'

interface OrderProduct {
  productId: string
  productName: string
  price: number
  imageUrl: string | null
  quantity: number
}

function PaymentWidget() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const tossOrderId = searchParams.get('tossOrderId') ?? ''
  const orderName = searchParams.get('orderName') ?? '주문'
  const amount = Number(searchParams.get('amount') ?? '0')

  const [widgetReady, setWidgetReady] = useState(false)
  const [paying, setPaying] = useState(false)
  const [product, setProduct] = useState<OrderProduct | null>(null)
  const paymentWidgetRef = useRef<unknown>(null)

  // Read product info from sessionStorage for the summary bar
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('orderProduct')
      if (raw) setProduct(JSON.parse(raw))
    } catch {
      // ignore — summary bar is optional display
    }
  }, [])

  useEffect(() => {
    if (!tossOrderId || !amount) {
      router.replace('/')
      return
    }

    const clientKey = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY
    if (!clientKey) {
      console.error('NEXT_PUBLIC_TOSS_CLIENT_KEY is not set')
      return
    }

    async function initWidget() {
      try {
        const { loadTossPayments } = await import('@tosspayments/tosspayments-sdk')
        const tossPayments = await loadTossPayments(clientKey as string)

        const widget = tossPayments.widgets({ customerKey: tossOrderId })
        paymentWidgetRef.current = widget

        await widget.setAmount({ currency: 'KRW', value: amount })

        await Promise.all([
          widget.renderPaymentMethods({
            selector: '#payment-widget',
            variantKey: 'DEFAULT',
          }),
          widget.renderAgreement({
            selector: '#payment-agreement',
            variantKey: 'AGREEMENT',
          }),
        ])
        setWidgetReady(true)
      } catch (err) {
        console.error('Failed to initialize TossPayments widget:', err)
      }
    }

    initWidget()
  }, [tossOrderId, amount, router])

  async function handlePayment() {
    const widget = paymentWidgetRef.current as {
      requestPayment: (params: unknown) => Promise<void>
    } | null

    if (!widget || paying) return

    setPaying(true)
    try {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? window.location.origin
      await widget.requestPayment({
        orderId: tossOrderId,
        orderName,
        successUrl: `${baseUrl}/order/complete`,
        failUrl: `${baseUrl}/order/fail`,
      })
    } catch (err) {
      console.error('requestPayment error:', err)
    } finally {
      setPaying(false)
    }
  }

  return (
    <Container fullHeight>
      <Header
        left={<BackButton onClick={() => router.back()} />}
        title="결제"
      />

      <div className="min-h-screen bg-gray-50 overflow-x-hidden pb-[calc(72px+env(safe-area-inset-bottom))]">
        {/* Order summary bar */}
        {product && (
          <div className="bg-white border-b border-gray-100 px-4 py-3 flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
              {product.imageUrl ? (
                <Image
                  src={product.imageUrl}
                  alt={product.productName}
                  fill
                  className="object-cover"
                  sizes="40px"
                />
              ) : (
                <div className="w-full h-full bg-gray-200" />
              )}
            </div>
            <p className="flex-1 text-sm font-medium text-gray-900 line-clamp-1">
              {product.productName}
            </p>
            <p className="text-sm font-bold text-gray-900 flex-shrink-0">
              {formatKRW(product.price)}
            </p>
          </div>
        )}

        {/* Toss widget container — must be bg-white to prevent style pollution */}
        <div className="bg-white mx-0 mt-0">
          {/* Payment method widget */}
          <div id="payment-widget" className="w-full min-h-[280px]">
            {!widgetReady && (
              <div className="min-h-[280px] animate-pulse bg-gray-100 w-full" />
            )}
          </div>
          {/* Agreement widget */}
          <div id="payment-agreement" className="w-full" />
        </div>

        {/* Amount summary + pay button */}
        <div className="px-4 pt-4 pb-[max(16px,env(safe-area-inset-bottom))]">
          <div className="flex justify-between items-center mb-4">
            <span className="text-base font-medium text-gray-700">최종 결제 금액</span>
            <span className="text-xl font-bold text-gray-900">{formatKRW(amount)}</span>
          </div>
        </div>
      </div>

      {/* Fixed bottom pay button */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] z-20">
        <button
          onClick={handlePayment}
          disabled={paying || !widgetReady}
          className="w-full h-[52px] bg-gray-900 text-white text-base font-semibold rounded-xl active:bg-gray-700 transition-colors disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed"
        >
          {paying ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              처리 중...
            </span>
          ) : (
            `결제하기 ${amount > 0 ? formatKRW(amount) : ''}`
          )}
        </button>
      </div>
    </Container>
  )
}

export default function PaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <Spinner size="lg" />
        </div>
      }
    >
      <PaymentWidget />
    </Suspense>
  )
}
