-- ============================================================
-- Light Shopping Mall — Seed Data (sample products)
-- Run AFTER schema.sql in: Supabase Dashboard > SQL Editor
-- ============================================================

INSERT INTO products (id, name, price, description, image_url, is_active, stock)
VALUES
  (
    gen_random_uuid(),
    '프리미엄 면 티셔츠',
    29000,
    '부드러운 100% 순면 소재로 제작된 기본 티셔츠입니다. 남녀 공용으로 착용 가능하며, 세탁 후에도 형태가 유지됩니다. 화이트, 블랙, 네이비 3가지 색상으로 제공됩니다.',
    NULL,
    true,
    50
  ),
  (
    gen_random_uuid(),
    '오가닉 코튼 후드티',
    59000,
    '유기농 면 소재를 사용한 친환경 후드 스웨트셔츠입니다. 안감에 기모 처리가 되어 있어 보온성이 뛰어납니다. 넉넉한 캥거루 포켓과 조절 가능한 드로스트링이 특징입니다.',
    NULL,
    true,
    30
  ),
  (
    gen_random_uuid(),
    '데일리 크로스백',
    45000,
    '일상적인 외출에 최적화된 미니 크로스백입니다. 내구성 좋은 폴리에스터 소재 사용, 지퍼 포켓과 카드 슬롯 내장. 스트랩 길이 조절이 가능하여 크로스백 또는 숄더백으로 활용할 수 있습니다.',
    NULL,
    true,
    20
  )
ON CONFLICT DO NOTHING;
