import Link from 'next/link'

export function ShopFooter() {
  return (
    <footer className="bg-gray-900 text-gray-400 mt-16">
      {/* SNS & Newsletter */}
      <div className="border-b border-gray-800">
        <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <p className="text-white font-semibold mb-1">Gerardo 뉴스레터 구독</p>
            <p className="text-sm text-gray-500">신상품, 할인 정보를 가장 먼저 받아보세요</p>
          </div>
          <div className="flex w-full md:w-auto">
            <input
              type="email"
              placeholder="이메일 주소 입력"
              className="flex-1 md:w-64 bg-gray-800 border border-gray-700 text-white text-sm px-4 py-2.5 rounded-l-lg outline-none focus:border-rose-500 transition-colors placeholder-gray-600"
            />
            <button className="bg-rose-500 hover:bg-rose-600 text-white text-sm font-semibold px-5 py-2.5 rounded-r-lg transition-colors whitespace-nowrap">
              구독하기
            </button>
          </div>
        </div>
      </div>

      {/* Main footer content */}
      <div className="max-w-6xl mx-auto px-4 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
        {/* Brand */}
        <div className="col-span-2 md:col-span-1">
          <div className="text-xl font-extrabold text-white mb-1">
            <span className="text-rose-400">G</span>erardo
          </div>
          <p className="text-xs text-gray-600 tracking-widest mb-4">SHOPPING MALL</p>
          <p className="text-sm text-gray-500 leading-relaxed">
            고객 만족을 최우선으로 생각하는<br />프리미엄 쇼핑몰 Gerardo입니다.
          </p>
          {/* SNS */}
          <div className="flex gap-3 mt-4">
            {['instagram', 'facebook', 'youtube'].map((sns) => (
              <a
                key={sns}
                href="#"
                className="w-8 h-8 bg-gray-800 hover:bg-rose-500 rounded-full flex items-center justify-center transition-colors"
                aria-label={sns}
              >
                <span className="text-xs text-gray-300">
                  {sns === 'instagram' ? 'IG' : sns === 'facebook' ? 'FB' : 'YT'}
                </span>
              </a>
            ))}
          </div>
        </div>

        {/* Customer service */}
        <div>
          <h4 className="text-white font-semibold text-sm mb-4">고객센터</h4>
          <p className="text-2xl font-bold text-white mb-1">1588-0000</p>
          <p className="text-xs text-gray-500 mb-4">평일 09:00 ~ 18:00<br />점심 12:00 ~ 13:00 제외</p>
          <ul className="space-y-2 text-sm">
            <li><Link href="#" className="hover:text-white transition-colors">공지사항</Link></li>
            <li><Link href="#" className="hover:text-white transition-colors">1:1 문의</Link></li>
            <li><Link href="#" className="hover:text-white transition-colors">FAQ</Link></li>
          </ul>
        </div>

        {/* Shopping info */}
        <div>
          <h4 className="text-white font-semibold text-sm mb-4">쇼핑 안내</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="#" className="hover:text-white transition-colors">주문/배송 조회</Link></li>
            <li><Link href="#" className="hover:text-white transition-colors">교환/반품 안내</Link></li>
            <li><Link href="#" className="hover:text-white transition-colors">배송 정책</Link></li>
            <li><Link href="#" className="hover:text-white transition-colors">적립금 안내</Link></li>
            <li><Link href="#" className="hover:text-white transition-colors">이용권/쿠폰</Link></li>
          </ul>
        </div>

        {/* Company info */}
        <div>
          <h4 className="text-white font-semibold text-sm mb-4">회사 정보</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="#" className="hover:text-white transition-colors">회사 소개</Link></li>
            <li><Link href="#" className="hover:text-white transition-colors">개인정보처리방침</Link></li>
            <li><Link href="#" className="hover:text-white transition-colors">이용약관</Link></li>
            <li><Link href="#" className="hover:text-white transition-colors">입점 문의</Link></li>
          </ul>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-gray-800">
        <div className="max-w-6xl mx-auto px-4 py-5">
          <p className="text-xs text-gray-600 leading-relaxed">
            상호명: 주식회사 Gerardo | 대표자: 홍길동 | 사업자등록번호: 000-00-00000 |
            통신판매업신고: 제2026-서울-0000호 | 주소: 서울특별시 강남구 테헤란로 123
          </p>
          <p className="text-xs text-gray-700 mt-2">
            © 2026 Gerardo Shopping Mall. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
