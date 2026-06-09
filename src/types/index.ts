// ============================================================
// Light Shopping Mall — Global TypeScript Type Definitions
// ============================================================

// ------------------------------------------------------------
// Order Status
// ------------------------------------------------------------

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'done' | 'cancelled'

// ------------------------------------------------------------
// Product
// ------------------------------------------------------------

export interface Product {
  id: string
  name: string
  price: number           // KRW, integer
  description: string | null
  image_url: string | null
  is_active: boolean
  stock: number
  created_at: string      // ISO 8601
  updated_at: string      // ISO 8601
}

/** Minimal product shape used in listing views */
export type ProductSummary = Pick<
  Product,
  'id' | 'name' | 'price' | 'image_url' | 'stock' | 'is_active'
>

/** Fields required when creating a new product */
export interface CreateProductInput {
  name: string
  price: number
  description?: string
  stock?: number
  image_url?: string
}

/** Fields allowed when updating an existing product */
export interface UpdateProductInput {
  name?: string
  price?: number
  description?: string
  stock?: number
  is_active?: boolean
  image_url?: string
}

// ------------------------------------------------------------
// Order
// ------------------------------------------------------------

export interface Order {
  id: string
  product_id: string
  quantity: number
  buyer_name: string
  buyer_phone: string
  address: string
  address_detail: string | null
  total_amount: number    // KRW, integer
  status: OrderStatus
  tracking_number: string | null
  payment_key: string | null   // TossPayments paymentKey
  toss_order_id: string        // UUID sent to TossPayments widget as orderId
  paid_at: string | null       // ISO 8601
  created_at: string           // ISO 8601
  updated_at: string           // ISO 8601
}

/** Order joined with product name — used in admin list views */
export interface OrderWithProduct extends Order {
  product_name: string
}

/** Fields required when creating a new order (pre-payment, status = 'pending') */
export interface CreateOrderInput {
  product_id: string
  quantity: number
  buyer_name: string
  buyer_phone: string
  address: string
  address_detail?: string
  toss_order_id: string
}

/** Fields allowed when updating an order (admin: tracking, status) */
export interface UpdateOrderInput {
  tracking_number?: string
  status?: OrderStatus
}

// ------------------------------------------------------------
// API Response shapes
// ------------------------------------------------------------

/** Generic API error response */
export interface ApiError {
  error: string
  details?: unknown
  toss_code?: string
}

/** POST /api/orders response */
export interface CreateOrderResponse {
  order_id: string
  toss_order_id: string
  total_amount: number
  order_name: string   // product name, passed to TossPayments widget
}

/** POST /api/payment/confirm request body */
export interface ConfirmPaymentRequest {
  paymentKey: string
  orderId: string   // toss_order_id
  amount: number
}

/** POST /api/payment/confirm success response */
export interface ConfirmPaymentResponse {
  success: true
  order_id: string
  toss_order_id: string
  payment_key: string
  status: OrderStatus
}

/** GET /api/orders/[tossOrderId] response (order complete page) */
export interface OrderCompleteResponse {
  order_id: string
  toss_order_id: string
  buyer_name: string
  product_name: string
  quantity: number
  total_amount: number
  status: OrderStatus
  paid_at: string | null
}
