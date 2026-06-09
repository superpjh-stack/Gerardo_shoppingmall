'use client'

import { useState } from 'react'
import Link from 'next/link'
import type { OrderWithProduct, OrderStatus } from '@/types'

type TabFilter = 'all' | OrderStatus

const TABS: { key: TabFilter; label: string }[] = [
  { key: 'all', label: '전체' },
  { key: 'paid', label: '결제완료' },
  { key: 'shipped', label: '발송완료' },
  { key: 'done', label: '구매확정' },
]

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

function formatOrderDate(iso: string): string {
  const d = new Date(iso)
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  const hh = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  return `${mm}.${dd} ${hh}:${min}`
}

interface Props {
  initialOrders: OrderWithProduct[]
  counts: Record<string, number>
  formatKRW: (n: number) => string
}

export function OrdersListClient({ initialOrders, counts, formatKRW }: Props) {
  const [activeTab, setActiveTab] = useState<TabFilter>('all')

  const filtered =
    activeTab === 'all' ? initialOrders : initialOrders.filter((o) => o.status === activeTab)

  return (
    <>
      {/* Tab bar */}
      <div className="sticky top-14 z-10 bg-white border-b border-gray-200 px-4">
        <div className="flex overflow-x-auto gap-1 py-2" style={{ scrollbarWidth: 'none' }}>
          {TABS.map((tab) => {
            const isActive = activeTab === tab.key
            const count = counts[tab.key] ?? 0
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex-shrink-0 px-4 min-h-[36px] rounded-full text-sm font-medium transition-colors whitespace-nowrap flex items-center gap-1 ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {tab.label}
                <span
                  className={`ml-1 inline-flex items-center justify-center w-5 h-5 rounded-full text-xs ${
                    isActive ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* List */}
      <main className="px-4 py-4 max-w-2xl mx-auto pb-24">
        <p className="text-sm text-gray-500 mb-3">총 {filtered.length}건</p>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-16 h-16 text-gray-200 mb-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
            </svg>
            <p className="text-base font-semibold text-gray-700 mb-2">아직 주문이 없습니다.</p>
            <p className="text-sm text-gray-500">고객의 첫 주문을 기다리고 있어요.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {filtered.map((order) => (
              <li key={order.id}>
                <Link href={`/admin/orders/${order.id}`}>
                  <div className="relative bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden cursor-pointer active:bg-gray-50">
                    {order.status === 'paid' && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500 rounded-l-xl" />
                    )}
                    <div className="p-4">
                      {/* Top: order id + status */}
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs text-gray-400 font-mono">
                          주문 #{order.id.substring(0, 8).toUpperCase()}
                        </span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[order.status] ?? ''}`}>
                          {STATUS_LABEL[order.status] ?? order.status}
                        </span>
                      </div>

                      {/* Middle: product + amount */}
                      <div className="flex items-center gap-3 mb-3">
                        <p className="text-sm font-semibold text-gray-900 truncate flex-1">
                          {order.product_name}
                        </p>
                        <p className="text-sm font-bold text-gray-900 flex-shrink-0">
                          {formatKRW(order.total_amount)}
                        </p>
                      </div>

                      {/* Bottom: buyer + date */}
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-gray-500">{order.buyer_name} 님</p>
                        <p className="text-xs text-gray-400">{formatOrderDate(order.created_at)}</p>
                      </div>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  )
}
