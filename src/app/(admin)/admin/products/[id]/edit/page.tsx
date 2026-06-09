'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import type { Product } from '@/types'

const inputCls =
  'w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20'
const inputErrCls =
  'w-full rounded-lg border border-red-500 px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20'

function formatPrice(raw: string): string {
  const digits = raw.replace(/[^\d]/g, '')
  if (!digits) return ''
  return Number(digits).toLocaleString('ko-KR')
}

function Skeleton() {
  return (
    <div className="animate-pulse px-4 py-4 max-w-2xl mx-auto space-y-5">
      <div className="w-full aspect-square max-w-xs mx-auto rounded-2xl bg-gray-200" />
      <div className="h-4 bg-gray-200 rounded w-1/3 mb-1.5" />
      <div className="h-12 bg-gray-200 rounded-lg w-full" />
      <div className="h-4 bg-gray-200 rounded w-1/3 mb-1.5" />
      <div className="h-12 bg-gray-200 rounded-lg w-full" />
      <div className="h-4 bg-gray-200 rounded w-1/3 mb-1.5" />
      <div className="h-12 bg-gray-200 rounded-lg w-full" />
    </div>
  )
}

export default function EditProductPage() {
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [form, setForm] = useState({
    name: '',
    price: '',
    description: '',
    stock: '',
    is_active: true,
  })

  useEffect(() => {
    async function fetchProduct() {
      try {
        const res = await fetch(`/api/products/${id}`)
        if (!res.ok) { router.push('/admin/products'); return }
        const data: Product = await res.json()
        setForm({
          name: data.name,
          price: data.price.toLocaleString('ko-KR'),
          description: data.description ?? '',
          stock: String(data.stock),
          is_active: data.is_active,
        })
        if (data.image_url) setImagePreview(data.image_url)
      } finally {
        setFetching(false)
      }
    }
    fetchProduct()
  }, [id, router])

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target
    if (name === 'price') {
      setForm((prev) => ({ ...prev, price: formatPrice(value) }))
    } else {
      setForm((prev) => ({ ...prev, [name]: value }))
    }
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, image: '파일 크기가 5MB를 초과합니다.' }))
      return
    }
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
    setErrors((prev) => ({ ...prev, image: '' }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (!form.name.trim()) next.name = '상품명을 입력해주세요.'
    const rawPrice = Number(form.price.replace(/[^\d]/g, ''))
    if (!form.price || rawPrice <= 0) next.price = '올바른 가격을 입력해주세요.'
    if (Object.keys(next).length > 0) { setErrors(next); return }

    setLoading(true)
    try {
      let imageUrl: string | undefined
      if (imageFile) {
        const fd = new FormData()
        fd.append('file', imageFile)
        const uploadRes = await fetch('/api/admin/upload', { method: 'POST', body: fd })
        const uploadData = await uploadRes.json()
        if (!uploadRes.ok) { setErrors({ image: uploadData.error ?? '이미지 업로드 실패' }); setLoading(false); return }
        imageUrl = uploadData.url
      }

      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          price: rawPrice,
          description: form.description.trim() || undefined,
          stock: Number(form.stock),
          is_active: form.is_active,
          ...(imageUrl && { image_url: imageUrl }),
        }),
      })
      const data = await res.json()
      if (!res.ok) { alert(data.error ?? '수정에 실패했습니다.'); return }
      router.push('/admin/products')
    } catch {
      alert('네트워크 오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white border-b border-gray-200 h-14 flex items-center px-4 gap-3">
        <Link
          href="/admin/products"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center -ml-2 text-gray-600 hover:text-gray-900"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
        </Link>
        <span className="text-base font-bold text-gray-900">상품 수정</span>
      </header>

      {fetching ? (
        <Skeleton />
      ) : (
        <form onSubmit={handleSubmit} className="px-4 py-4 max-w-2xl mx-auto pb-32 md:grid md:grid-cols-2 md:gap-6">
          {/* Image */}
          <div className="mb-6 md:mb-0">
            <div className="relative w-full aspect-square max-w-xs mx-auto">
              <label className="relative block w-full h-full rounded-2xl overflow-hidden bg-gray-100 cursor-pointer group">
                {imagePreview ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imagePreview} alt="미리보기" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity">
                      <p className="text-white text-sm font-medium">사진 변경</p>
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full rounded-2xl border-2 border-dashed border-gray-300 bg-white flex flex-col items-center justify-center gap-2 hover:border-indigo-400 hover:bg-indigo-50 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 text-gray-300">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" />
                    </svg>
                    <p className="text-sm text-gray-500">이미지 선택</p>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </label>
            </div>
            {errors.image && <p className="text-xs text-red-600 mt-2 text-center">{errors.image}</p>}
          </div>

          {/* Fields */}
          <div>
            {/* Name */}
            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                상품명 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="상품명을 입력하세요"
                maxLength={100}
                className={errors.name ? inputErrCls : inputCls}
              />
              {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
            </div>

            {/* Price */}
            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                가격 <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-gray-500 pointer-events-none">₩</span>
                <input
                  type="text"
                  name="price"
                  inputMode="numeric"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="0"
                  className={`${errors.price ? inputErrCls : inputCls} pl-8 text-right`}
                />
              </div>
              {errors.price && <p className="text-xs text-red-600 mt-1">{errors.price}</p>}
            </div>

            {/* Stock */}
            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">재고 수량</label>
              <input
                type="text"
                name="stock"
                inputMode="numeric"
                value={form.stock}
                onChange={handleChange}
                placeholder="999"
                className={errors.stock ? inputErrCls : inputCls}
              />
              {errors.stock && <p className="text-xs text-red-600 mt-1">{errors.stock}</p>}
            </div>

            {/* Description */}
            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">상품 설명 (선택)</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={4}
                placeholder="상품에 대한 상세 설명을 입력하세요..."
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 resize-none"
              />
            </div>

            {/* Active toggle */}
            <div className="flex items-center justify-between py-4 border-t border-gray-100">
              <div>
                <p className="text-sm font-medium text-gray-900">판매 활성화</p>
                <p className="text-xs text-gray-500 mt-0.5">비활성화 시 고객에게 노출되지 않습니다.</p>
              </div>
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, is_active: !p.is_active }))}
                aria-label="판매 활성화 토글"
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
                  form.is_active ? 'bg-indigo-600' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform duration-200 ${
                    form.is_active ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Fixed bottom buttons */}
      {!fetching && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3">
          <div className="flex gap-3 max-w-2xl mx-auto">
            <Link
              href="/admin/products"
              className="flex-1 min-h-[44px] rounded-lg border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 active:bg-gray-100 transition-colors flex items-center justify-center"
            >
              취소
            </Link>
            <button
              type="submit"
              form=""
              onClick={handleSubmit}
              disabled={loading}
              className="flex-[2] min-h-[44px] rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  저장 중...
                </>
              ) : '변경사항 저장'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
