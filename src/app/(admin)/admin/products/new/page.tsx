'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

const inputCls =
  'w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20'
const inputErrCls =
  'w-full rounded-lg border border-red-500 px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20'

function formatPrice(raw: string): string {
  const digits = raw.replace(/[^\d]/g, '')
  if (!digits) return ''
  return Number(digits).toLocaleString('ko-KR')
}

export default function NewProductPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [loading, setLoading] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isActive, setIsActive] = useState(true)
  const [form, setForm] = useState({
    name: '',
    price: '',
    description: '',
    stock: '999',
  })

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

  function removeImage() {
    setImageFile(null)
    setImagePreview('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  function validate() {
    const next: Record<string, string> = {}
    if (!form.name.trim()) next.name = '상품명을 입력해주세요.'
    const rawPrice = Number(form.price.replace(/[^\d]/g, ''))
    if (!form.price || rawPrice <= 0) next.price = '올바른 가격을 입력해주세요.'
    const stock = Number(form.stock)
    if (isNaN(stock) || stock < 0) next.stock = '올바른 재고 수량을 입력해주세요.'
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
      let imageUrl: string | undefined

      if (imageFile) {
        setUploadingImage(true)
        const fd = new FormData()
        fd.append('file', imageFile)
        const uploadRes = await fetch('/api/admin/upload', { method: 'POST', body: fd })
        const uploadData = await uploadRes.json()
        setUploadingImage(false)
        if (!uploadRes.ok) {
          setErrors({ image: uploadData.error ?? '이미지 업로드에 실패했습니다.' })
          setLoading(false)
          return
        }
        imageUrl = uploadData.url
      }

      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          price: Number(form.price.replace(/[^\d]/g, '')),
          description: form.description.trim() || undefined,
          stock: Number(form.stock),
          is_active: isActive,
          image_url: imageUrl,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        alert(data.error ?? '상품 등록에 실패했습니다.')
        return
      }
      router.push('/admin/products')
    } catch {
      alert('네트워크 오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }

  const isFormValid = form.name.trim() && form.price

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
        <span className="text-base font-bold text-gray-900">새 상품 등록</span>
      </header>

      {/* Form */}
      <form onSubmit={handleSubmit} className="px-4 py-4 max-w-2xl mx-auto pb-32 md:grid md:grid-cols-2 md:gap-6">
        {/* Image upload */}
        <div className="mb-6 md:mb-0">
          <div className="relative w-full aspect-square max-w-xs mx-auto">
            {imagePreview ? (
              <div className="relative w-full h-full rounded-2xl overflow-hidden bg-gray-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imagePreview} alt="미리보기" className="w-full h-full object-cover" />
                {uploadingImage && (
                  <div className="absolute inset-0 bg-white/70 flex flex-col items-center justify-center rounded-2xl">
                    <svg className="animate-spin w-8 h-8 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    <p className="text-sm text-gray-600 mt-2">업로드 중...</p>
                  </div>
                )}
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center text-white hover:bg-black/70"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ) : (
              <label className="relative w-full h-full rounded-2xl border-2 border-dashed border-gray-300 bg-white flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 text-gray-300">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
                </svg>
                <p className="text-sm text-gray-500">사진 선택 또는 촬영</p>
                <p className="text-xs text-gray-400">JPG, PNG, WebP · 최대 5MB</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  capture="environment"
                  onChange={handleImageChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </label>
            )}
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
            <div className="flex justify-between mt-1">
              {errors.name ? (
                <p className="text-xs text-red-600">{errors.name}</p>
              ) : <span />}
              <p className="text-xs text-gray-400">{form.name.length}/100</p>
            </div>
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
            {errors.stock ? (
              <p className="text-xs text-red-600 mt-1">{errors.stock}</p>
            ) : (
              <p className="text-xs text-gray-400 mt-1">기본값 999 (무제한)</p>
            )}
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
              onClick={() => setIsActive((v) => !v)}
              aria-label="판매 활성화 토글"
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
                isActive ? 'bg-indigo-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform duration-200 ${
                  isActive ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
      </form>

      {/* Fixed bottom button */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 pb-safe">
        <button
          type="submit"
          form=""
          onClick={handleSubmit}
          disabled={loading || !isFormValid}
          className="w-full min-h-[44px] rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <svg className="animate-spin w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              등록 중...
            </>
          ) : '상품 등록'}
        </button>
      </div>
    </div>
  )
}
