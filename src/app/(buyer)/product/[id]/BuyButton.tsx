'use client'

import { useRouter } from 'next/navigation'

interface BuyButtonProps {
  productId: string
  productName: string
  price: number
  imageUrl: string | null
  outOfStock: boolean
}

export function BuyButton({
  productId,
  productName,
  price,
  imageUrl,
  outOfStock,
}: BuyButtonProps) {
  const router = useRouter()

  function handleBuy() {
    // Persist product info for the order page
    sessionStorage.setItem(
      'orderProduct',
      JSON.stringify({
        productId,
        productName,
        price,
        imageUrl,
        quantity: 1,
      }),
    )
    router.push(`/order?productId=${productId}`)
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] z-20">
      {outOfStock ? (
        <button
          disabled
          className="w-full h-[52px] bg-gray-200 text-gray-400 text-base font-semibold rounded-xl cursor-not-allowed"
        >
          품절
        </button>
      ) : (
        <button
          onClick={handleBuy}
          className="w-full h-[52px] bg-gray-900 text-white text-base font-semibold rounded-xl active:bg-gray-700 transition-colors"
        >
          구매하기
        </button>
      )}
    </div>
  )
}
