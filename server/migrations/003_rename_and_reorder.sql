-- 아이스브레이커 → 아이스브레이킹 명칭 변경 + 순서(order) 필드 추가
ALTER TABLE games ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0;

UPDATE games SET name = '아이스브레이킹', sort_order = 1 WHERE name = '아이스브레이커';
UPDATE games SET sort_order = 1 WHERE name = '아이스브레이킹';
UPDATE games SET sort_order = 2 WHERE name = '보드게임 타임';
UPDATE games SET sort_order = 3 WHERE name = '사진 미션';
