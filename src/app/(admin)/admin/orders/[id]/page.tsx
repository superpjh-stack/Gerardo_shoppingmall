'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import type { OrderWithProduct, OrderStatus } from '@/types'

const STATUS_BADGE: Record<OrderStatus, string> = {
  pending: 'bg-gray-100 text-gray-600 border border-gray-300',
  paid: 'bg-blue-100 text-blue-700 border border-blue-300',
  shipped: 'bg-amber-100 text-amber-700 border border-amber-300',
  done: 'bg-green-100 text-green-700 border border-green-300',
  cancelled: 'bg-red-100 text-red-600 border border-red-300',
}
const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: '결제대기',
  paid: '결제완료',
  shipped: '발송완료',
  done: '구매확정',
  cancelled: '취소됨',
}

function formatKRW(n: number) {
  return '₩' + n.toLocaleString('ko-KR')
}
function formatDateTime(iso: string) {
  const d = new Date(iso)
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    await navigator.clipboard.writeText(value)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  return (
    <button
      onClick={copy}
      className="p-1.5 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
      aria-label="복사"
    >
      {copied ? (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 text-green-600">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
        </svg>
      ) : (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
        </svg>
      )}
    </button>
  )
}

function InfoRow({ label, value, copyable }: { label: string; value: string; copyable?: boolean }) {
  return (
    <div className="flex items-center justify-between py-3">
      <span className="text-xs text-gray-500 w-16 flex-shrink-0">{label}</span>
      <div className="flex items-center gap-2 flex-1 justify-end ml-4">
        <span className="text-sm text-gray-900 text-right">{value}</span>
        {copyable && <CopyButton value={value} />}
      </div>
    </div>
  )
}

export default function AdminOrderDetailPage() {
  const router = useRouter()
  const { id } = useParams<{ id: string }>()

  const [order, setOrder] = useState<OrderWithProduct | null>(null)
  const [fetching, setFetching] = useState(true)
  const [trackingNumber, setTrackingNumber] = useState('')
  const [trackingError, setTrackingError] = useState('')
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => {
    async function fetchOrder() {
      try {
        const res = await fetch(`/api/admin/orders/${id}`)
        const data = await res.json()
        if (!res.ok) { router.push('/admin/orders'); return }
        setOrder(data)
        setTrackingNumber(data.tracking_number ?? '')
      } finally {
        setFetching(false)
      }
    }
    fetchOrder()
  }, [id, router])

  async function handleShip() {
    if (!trackingNumber.trim()) {
      setTrackingError('운송장 번호를 입력해주세요.')
      return
    }
    setTrackingError('')
    setSaving(true)
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tracking_number: trackingNumber.trim(), status: 'shipped' }),
      })
      const data = await res.json()
      if (!res.ok) { alert(data.error ?? '저장에 실패했습니다.'); return }
      setOrder(data)
      setToast('✓ 발송 처리 완료')
      setTimeout(() => setToast(''), 2500)
    } catch {
      alert('네트워크 오류가 발생했습니다.')
    } finally {
      setSaving(false)
    }
  }

  if (fetching) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="sticky top-0 z-10 bg-white border-b border-gray-200 h-14 flex items-center px-4">
          <div className="animate-pulse flex items-center gap-3 w-full">
            <div className="h-6 w-6 rounded bg-gray-200" />
            <div className="h-5 w-24 rounded bg-gray-200" />
          </div>
        </header>
        <div className="animate-pulse px-4 py-4 max-w-2xl mx-auto space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
              <div className="h-4 bg-gray-200 rounded w-1/4" />
              <div className="h-4 bg-gray-200 rounded w-3/4" />
              <div className="h-4 bg-gray-200 rounded w-1/2" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (!order) return null

  const isPaid = order.status === 'paid'
  const isShippedOrDone = order.status === 'shipped' || order.status === 'done'

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white border-b border-gray-200 h-14 flex items-center px-4">
        <Link
          href="/admin/orders"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center -ml-2 text-gray-600 hover:text-gray-900"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
        </Link>
        <p className="flex-1 text-center text-base font-bold text-gray-900">주문 상세</p>
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[order.status] ?? ''}`}>
          {STATUS_LABEL[order.status] ?? order.status}
        </span>
      </header>

      {/* Content */}
      <main className="px-4 py-4 max-w-2xl mx-auto pb-36 md:grid md:grid-cols-2 md:gap-4">
        {/* Order summary card */}
        <div>
          <div className="bg-white rounded-xl border border-gray-200 mb-3 shadow-sm">
            <div className="px-4 py-3 border-b border-gray-100">
              <p className="text-sm font-semibold text-gray-900">주문 정보</p>
            </div>
            <div className="px-4 py-4">
              <div className="divide-y divide-gray-50">
                <InfoRow label="주문번호" value={order.id.substring(0, 8).toUpperCase()} copyable />
                <InfoRow label="주문일시" value={formatDateTime(order.created_at)} />
                <div className="flex items-center justify-between py-3">
                  <span className="text-xs text-gray-500 w-16 flex-shrink-0">결제금액</span>
                  <span className="text-sm font-bold text-indigo-700">{formatKRW(order.total_amount)}</span>
                </div>
                {order.paid_at && (
                  <InfoRow label="결제일시" value={formatDateTime(order.paid_at)} />
                )}
                <InfoRow label="상품명" value={order.product_name} />
                <InfoRow label="수량" value={`${order.quantity}개`} />
              </div>
            </div>
          </div>
        </div>

        <div>
          {/* Buyer info card */}
          <div className="bg-white rounded-xl border border-gray-200 mb-3 shadow-sm">
            <div className="px-4 py-3 border-b border-gray-100">
              <p className="text-sm font-semibold text-gray-900">구매자 정보</p>
            </div>
            <div className="px-4 divide-y divide-gray-50">
              <InfoRow label="이름" value={order.buyer_name} />
              <InfoRow label="연락처" value={order.buyer_phone} copyable />
            </div>
          </div>

          {/* Shipping address card */}
          <div className="bg-white rounded-xl border border-gray-200 mb-3 shadow-sm">
            <div className="px-4 py-3 border-b border-gray-100">
              <p className="text-sm font-semibold text-gray-900">배송지</p>
            </div>
            <div className="px-4 py-4">
              <p className="text-sm text-gray-900 leading-relaxed">{order.address}</p>
              {order.address_detail && (
                <p className="text-sm text-gray-700 mt-0.5">{order.address_detail}</p>
              )}
              <button
                onClick={() => navigator.clipboard.writeText([order.address, order.address_detail].filter(Boolean).join(' '))}
                className="mt-3 inline-flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-800 font-medium"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-3.5 h-3.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
                </svg>
                배송지 전체 복사
              </button>
            </div>
          </div>

          {/* Tracking input card (paid state) */}
          {isPaid && (
            <div className="bg-white rounded-xl border border-gray-200 mb-3 shadow-sm">
              <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-indigo-600">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
                </svg>
                <p className="text-sm font-semibold text-gray-900">발송 처리</p>
              </div>
              <div className="px-4 py-4">
                <p className="text-sm text-gray-600 mb-4">포장 완료 후 운송장 번호를 입력하고 발송 처리하세요.</p>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  운송장 번호 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={trackingNumber}
                  onChange={(e) => { setTrackingNumber(e.target.value); setTrackingError('') }}
                  placeholder="운송장 번호를 입력하세요 (숫자/하이픈)"
                  className={`w-full rounded-lg border px-4 py-3 text-lg tracking-widest text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 transition-colors ${
                    trackingError
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                      : 'border-gray-300 focus:border-indigo-500 focus:ring-indigo-500/20'
                  }`}
                />
                {trackingError && <p className="text-xs text-red-600 mt-1">{trackingError}</p>}
              </div>
            </div>
          )}

          {/* Tracking display card (shipped/done state) */}
          {isShippedOrDone && (
            <div className="bg-amber-50 rounded-xl border border-amber-200 mb-3">
              <div className="px-4 py-4">
                <div className="flex items-center gap-2 mb-3">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-amber-600">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-sm font-semibold text-amber-800">발송 완료</p>
                </div>
                {order.tracking_number && (
                  <div className="relative bg-white rounded-lg px-4 py-3">
                    <p className="text-xs text-gray-500 mb-1">운송장 번호</p>
                    <p className="text-base font-mono font-semibold text-gray-900 tracking-widest">{order.tracking_number}</p>
                    <div className="absolute top-2 right-2">
                      <CopyButton value={order.tracking_number} />
                    </div>
                  </div>
                )}
                {order.status === 'done' && (
                  <div className="mt-3 inline-flex items-center gap-1.5 text-xs text-green-700 font-medium">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    구매 확정됨
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Fixed bottom ship button (paid only) */}
      {isPaid && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3">
          <button
            onClick={handleShip}
            disabled={saving || !trackingNumber.trim()}
            className="w-full min-h-[52px] rounded-xl bg-indigo-600 text-base font-bold text-white hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm flex items-center justify-center gap-2"
          >
            {saving ? (
              <>
                <svg className="animate-spin w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                처리 중...
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
                </svg>
                발송 완료 처리
              </>
            )}
          </button>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-gray-900 text-white text-sm font-medium px-5 py-3 rounded-full shadow-lg pointer-events-none">
          {toast}
        </div>
      )}
    </div>
  )
}
