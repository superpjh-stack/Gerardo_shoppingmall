import { prisma } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { MobileNav, adminNavItems } from '@/components/layout/MobileNav'
import { formatKRW } from '@/lib/utils'
import type { OrderWithProduct, OrderStatus } from '@/types'
import { OrdersListClient } from './OrdersListClient'

export const revalidate = 0

export default async function AdminOrdersPage() {
  const session = await getSession()
  if (!session.adminId) redirect('/admin/login')

  let items: OrderWithProduct[] = []

  try {
    const orders = await prisma.order.findMany({
      include: { product: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
    })

    items = orders.map((o) => ({
      id: o.id,
      product_id: o.productId,
      quantity: o.quantity,
      buyer_name: o.buyerName,
      buyer_phone: o.buyerPhone,
      address: o.address,
      address_detail: o.addressDetail,
      total_amount: o.totalAmount,
      status: o.status as OrderStatus,
      tracking_number: o.trackingNumber,
      payment_key: o.paymentKey,
      toss_order_id: o.tossOrderId,
      paid_at: o.paidAt?.toISOString() ?? null,
      created_at: o.createdAt.toISOString(),
      updated_at: o.updatedAt.toISOString(),
      product_name: o.product.name,
    }))
  } catch (err) {
    console.error('Failed to fetch orders:', err)
  }

  // Count per status for tab badges
  const counts: Record<string, number> = { all: items.length }
  for (const o of items) {
    counts[o.status] = (counts[o.status] ?? 0) + 1
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white border-b border-gray-200 px-4 h-14 flex items-center justify-between">
        <span className="text-lg font-bold text-gray-900">주문 관리</span>
        <form action="/api/admin/auth/logout" method="POST">
          <button
            type="submit"
            className="text-sm text-gray-500 hover:text-gray-700 min-h-[44px] flex items-center px-2"
          >
            로그아웃
          </button>
        </form>
      </header>

      {/* Orders list with tab filter (client) */}
      <OrdersListClient
        initialOrders={items}
        counts={counts}
        formatKRW={formatKRW}
      />

      <MobileNav items={adminNavItems} />
    </div>
  )
}
