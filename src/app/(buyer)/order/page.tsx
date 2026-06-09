'use client'

import { useState, useEffect, useRef, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { v4 as uuidv4 } from 'uuid'
import Image from 'next/image'
import { Container } from '@/components/layout/Container'
import { Header, BackButton } from '@/components/layout/Header'
import { Spinner } from '@/components/ui/Spinner'
import { cn, formatKRW, isValidPhone, isNotEmpty } from '@/lib/utils'

// Shape stored in sessionStorage by BuyButton
interface OrderProduct {
  productId: string
  productName: string
  price: number
  imageUrl: string | null
  quantity: number
}

function OrderForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const productId = searchParams.get('productId') ?? ''

  const [product, setProduct] = useState<OrderProduct | null>(null)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [form, setForm] = useState({
    buyer_name: '',
    buyer_phone: '',
    address: '',
    address_detail: '',
  })

  // Kakao address popup state
  const [showKakao, setShowKakao] = useState(false)
  const kakaoRef = useRef<HTMLDivElement>(null)

  // Read product info from sessionStorage; redirect home if missing
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('orderProduct')
      if (!raw) {
        router.replace('/')
        return
      }
      const parsed: OrderProduct = JSON.parse(raw)
      if (!parsed.productId || parsed.productId !== productId) {
        router.replace('/')
        return
      }
      setProduct(parsed)
    } catch {
      router.replace('/')
    }
  }, [productId, router])

  // Inject Kakao address script once
  useEffect(() => {
    if (document.getElementById('kakao-postcode-script')) return
    const script = document.createElement('script')
    script.id = 'kakao-postcode-script'
    script.src = '//t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js'
    script.async = true
    document.head.appendChild(script)
  }, [])

  function openKakaoAddress() {
    const win = window as unknown as {
      daum?: { Postcode: new (opts: unknown) => { open: () => void } }
    }
    if (!win.daum?.Postcode) {
      alert('주소 검색 서비스를 불러오는 중입니다. 잠시 후 다시 시도해주세요.')
      return
    }
    setShowKakao(true)
    setTimeout(() => {
      new win.daum!.Postcode({
        oncomplete: (result: { roadAddress: string; jibunAddress: string }) => {
          const addr = result.roadAddress || result.jibunAddress
          setForm((prev) => ({ ...prev, address: addr, address_detail: '' }))
          setErrors((prev) => ({ ...prev, address: '' }))
          setShowKakao(false)
          // Focus detail input after address selection
          setTimeout(() => {
            document.getElementById('address_detail')?.focus()
          }, 100)
        },
        onclose: () => setShowKakao(false),
        width: '100%',
        height: '100%',
      }).open()
    }, 50)
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target
    // Auto-format phone number
    if (name === 'buyer_phone') {
      const digits = value.replace(/\D/g, '')
      let formatted = digits
      if (digits.length > 7) {
        formatted = digits.replace(/(\d{3})(\d{4})(\d{0,4})/, '$1-$2-$3')
      } else if (digits.length > 3) {
        formatted = digits.replace(/(\d{3})(\d{0,4})/, '$1-$2')
      }
      setForm((prev) => ({ ...prev, [name]: formatted }))
    } else {
      setForm((prev) => ({ ...prev, [name]: value }))
    }
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  function validate() {
    const next: Record<string, string> = {}
    if (!isNotEmpty(form.buyer_name) || form.buyer_name.trim().length < 2)
      next.buyer_name = '이름을 2자 이상 입력해주세요.'
    if (!isValidPhone(form.buyer_phone))
      next.buyer_phone = '올바른 전화번호를 입력해주세요. (010-XXXX-XXXX)'
    if (!isNotEmpty(form.address))
      next.address = '주소를 입력해주세요.'
    return next
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setLoading(true)
    try {
      const tossOrderId = uuidv4()
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: productId,
          quantity: 1,
          buyer_name: form.buyer_name.trim(),
          buyer_phone: form.buyer_phone,
          address: form.address,
          address_detail: form.address_detail.trim() || undefined,
          toss_order_id: tossOrderId,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        alert(data.error ?? '주문 생성에 실패했습니다.')
        return
      }

      // Store payment info for the payment page
      sessionStorage.setItem(
        'pendingOrder',
        JSON.stringify({
          tossOrderId: data.toss_order_id,
          orderName: data.order_name,
          amount: data.total_amount,
        }),
      )

      const params = new URLSearchParams({
        tossOrderId: data.toss_order_id,
        orderName: data.order_name,
        amount: String(data.total_amount),
      })
      router.push(`/payment?${params.toString()}`)
    } catch {
      alert('네트워크 오류가 발생했습니다. 다시 시도해주세요.')
    } finally {
      setLoading(false)
    }
  }

  if (!product) {
    return (
      <Container fullHeight>
        <div className="flex items-center justify-center min-h-screen">
          <Spinner size="lg" />
        </div>
      </Container>
    )
  }

  const total = product.price * product.quantity

  return (
    <Container fullHeight>
      <Header
        left={<BackButton onClick={() => router.back()} />}
        title="주문 정보 입력"
      />

      {/* Scrollable content */}
      <div className="bg-gray-50 min-h-screen pb-[calc(52px+env(safe-area-inset-bottom)+24px)]">

        {/* Order summary bar */}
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

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="bg-white px-4 py-5 mt-2 space-y-5">
            <p className="text-base font-semibold text-gray-900 mb-4">배송 정보</p>

            {/* Name */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">
                이름 <span className="text-red-500">*</span>
              </label>
              <input
                name="buyer_name"
                value={form.buyer_name}
                onChange={handleChange}
                placeholder="홍길동"
                autoComplete="name"
                inputMode="text"
                className={cn(
                  'w-full h-12 px-4 text-base border rounded-xl transition-colors placeholder:text-gray-400 focus:outline-none focus:ring-1',
                  errors.buyer_name
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-500 bg-red-50'
                    : 'border-gray-200 focus:border-gray-900 focus:ring-gray-900',
                )}
              />
              {errors.buyer_name && (
                <p className="text-[13px] text-red-500">{errors.buyer_name}</p>
              )}
            </div>

            {/* Phone */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">
                연락처 <span className="text-red-500">*</span>
              </label>
              <input
                name="buyer_phone"
                value={form.buyer_phone}
                onChange={handleChange}
                type="tel"
                inputMode="numeric"
                placeholder="010-0000-0000"
                autoComplete="tel"
                maxLength={13}
                className={cn(
                  'w-full h-12 px-4 text-base border rounded-xl transition-colors placeholder:text-gray-400 focus:outline-none focus:ring-1',
                  errors.buyer_phone
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-500 bg-red-50'
                    : 'border-gray-200 focus:border-gray-900 focus:ring-gray-900',
                )}
              />
              {errors.buyer_phone && (
                <p className="text-[13px] text-red-500">{errors.buyer_phone}</p>
              )}
            </div>

            {/* Address */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">
                주소 <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-2">
                <input
                  readOnly
                  value={form.address}
                  placeholder="주소 검색 버튼을 눌러주세요"
                  className={cn(
                    'flex-1 h-12 px-4 text-base border rounded-xl bg-gray-50 text-gray-700 cursor-not-allowed focus:outline-none',
                    errors.address ? 'border-red-400' : 'border-gray-200',
                  )}
                />
                <button
                  type="button"
                  onClick={openKakaoAddress}
                  className="h-12 px-4 bg-gray-900 text-white text-sm font-medium rounded-xl whitespace-nowrap active:bg-gray-700 transition-colors"
                >
                  주소 검색
                </button>
              </div>
              {errors.address && (
                <p className="text-[13px] text-red-500">{errors.address}</p>
              )}
            </div>

            {/* Address detail */}
            <div className="space-y-1.5">
              <label htmlFor="address_detail" className="block text-sm font-medium text-gray-700">
                상세주소
              </label>
              <input
                id="address_detail"
                name="address_detail"
                value={form.address_detail}
                onChange={handleChange}
                placeholder="101동 202호"
                autoComplete="address-line2"
                className="w-full h-12 px-4 text-base border border-gray-200 rounded-xl placeholder:text-gray-400 focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-colors"
              />
            </div>
          </div>

          {/* Price summary */}
          <div className="bg-white px-4 py-4 mt-2">
            <div className="flex justify-between items-center py-2.5">
              <span className="text-sm text-gray-500">상품금액</span>
              <span className="text-sm font-medium text-gray-900">{formatKRW(product.price)}</span>
            </div>
            <div className="border-t border-gray-100" />
            <div className="flex justify-between items-center py-2.5">
              <span className="text-sm text-gray-500">배송비</span>
              <span className="text-sm font-medium text-gray-900">무료</span>
            </div>
            <div className="border-t border-gray-100" />
            <div className="flex justify-between items-center py-3">
              <span className="text-base font-semibold text-gray-900">합계</span>
              <span className="text-xl font-bold text-gray-900">{formatKRW(total)}</span>
            </div>
          </div>

          {/* Spacer so fixed button doesn't overlap last content */}
          <div className="h-4" />
        </form>
      </div>

      {/* Fixed bottom CTA */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] z-20">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading}
          className={cn(
            'w-full h-[52px] text-base font-semibold rounded-xl transition-colors',
            loading
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-gray-900 text-white active:bg-gray-700',
          )}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              처리 중...
            </span>
          ) : (
            '결제하기'
          )}
        </button>
      </div>

      {/* Kakao address popup overlay */}
      {showKakao && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end">
          <div className="w-full bg-white rounded-t-2xl" style={{ height: '100dvh' }}>
            <div className="flex items-center justify-between px-4 h-14 border-b border-gray-100">
              <span className="text-base font-semibold text-gray-900">주소 검색</span>
              <button
                type="button"
                onClick={() => setShowKakao(false)}
                className="w-11 h-11 flex items-center justify-center text-gray-500"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <div ref={kakaoRef} id="kakao-postcode-container" className="w-full h-full" />
          </div>
        </div>
      )}
    </Container>
  )
}

export default function OrderPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <Spinner size="lg" />
        </div>
      }
    >
      <OrderForm />
    </Suspense>
  )
}
