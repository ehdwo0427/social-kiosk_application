-- 데이트 피크닉 특화 게임 콘텐츠 전면 개편
-- 기존 3개 게임을 데이트/소개팅에 최적화된 5단계로 교체

-- 기존 게임 비활성화
UPDATE games SET enabled = FALSE;

-- 1단계: 아이스브레이킹 (5분) - 가볍게 분위기 풀기
INSERT INTO games (name, description, rules, sort_order, enabled) VALUES
('아이스브레이킹', '가볍게 분위기를 풀어봐요', '{
  "duration": 300,
  "items": [
    {"title": "두 가지 진실 한 가지 거짓", "desc": "자기에 대한 사실 2개와 거짓 1개를 말해보세요. 상대방이 거짓을 맞혀보는 게임이에요!"},
    {"title": "첫인상 게임", "desc": "서로의 첫인상을 솔직하게 말해보세요. 의외의 반전이 있을지도!"},
    {"title": "나를 소개하는 세 단어", "desc": "자신을 표현하는 단어 3개를 고르고 이유를 설명해보세요."},
    {"title": "요즘 빠진 것", "desc": "요즘 빠져 있는 드라마, 음식, 취미, 장소 등을 공유해보세요."},
    {"title": "텔레파시 게임", "desc": "하나, 둘, 셋에 같은 단어를 외쳐보세요! 주제: 좋아하는 음식 → 여행지 → 계절"},
    {"title": "공통점 찾기", "desc": "서로의 공통점 5가지를 찾아보세요. 의외로 많을 수도 있어요!"},
    {"title": "MBTI 토크", "desc": "서로의 MBTI를 공유하고, 실제 성격이랑 맞는지 이야기해보세요."},
    {"title": "별명 지어주기", "desc": "오늘 처음 만난 인상으로 서로에게 귀여운 별명을 지어주세요."}
  ]
}', 1, TRUE)
ON CONFLICT (name) DO UPDATE SET
  description = EXCLUDED.description,
  rules = EXCLUDED.rules,
  sort_order = EXCLUDED.sort_order,
  enabled = EXCLUDED.enabled;

-- 2단계: 호감도 UP 질문 타임 (8분) - 서로를 더 알아가기
INSERT INTO games (name, description, rules, sort_order, enabled) VALUES
('호감도 UP 질문', '서로를 더 깊이 알아가는 시간', '{
  "duration": 480,
  "items": [
    {"title": "이상적인 주말", "desc": "가장 이상적인 주말 하루를 시간대별로 설명해보세요. 상대방도 같이 해보세요!"},
    {"title": "여행 스타일", "desc": "계획형 vs 즉흥형? 좋아하는 여행 스타일과 가장 기억에 남는 여행지를 공유해보세요."},
    {"title": "인생 버킷리스트", "desc": "꼭 해보고 싶은 것 3가지를 말해보세요. 겹치는 게 있다면 같이 해볼 수도?"},
    {"title": "음식 취향 탐구", "desc": "좋아하는 음식 TOP 3, 절대 못 먹는 음식, 최근 맛집을 공유해보세요."},
    {"title": "소확행 (소소한 행복)", "desc": "일상에서 느끼는 작은 행복 3가지를 나눠보세요."},
    {"title": "영화/드라마 취향", "desc": "인생 영화 or 드라마를 소개하고, 왜 좋아하는지 설명해보세요."},
    {"title": "10년 후 나는?", "desc": "10년 후 어떤 모습이고 싶은지 서로 이야기해보세요."},
    {"title": "스트레스 해소법", "desc": "스트레스 받을 때 어떻게 푸시나요? 서로의 방법을 공유해보세요."},
    {"title": "반려동물 이야기", "desc": "키우는 반려동물이 있다면 자랑을! 없다면 키워보고 싶은 동물은?"},
    {"title": "추억의 노래", "desc": "자신에게 의미 있는 노래 한 곡을 소개하고 그 이유를 말해보세요."}
  ]
}', 2, TRUE)
ON CONFLICT (name) DO UPDATE SET
  description = EXCLUDED.description,
  rules = EXCLUDED.rules,
  sort_order = EXCLUDED.sort_order,
  enabled = EXCLUDED.enabled;

-- 3단계: 밸런스 게임 (7분) - 재미있게 가치관 탐구
INSERT INTO games (name, description, rules, sort_order, enabled) VALUES
('밸런스 게임', '웃기면서도 서로의 가치관을 알 수 있어요', '{
  "duration": 420,
  "items": [
    {"title": "연애 밸런스", "desc": "매일 짧게 연락 vs 가끔 길게 연락?\n먼저 고른 뒤 이유를 설명해보세요!"},
    {"title": "데이트 밸런스", "desc": "집 데이트 vs 밖 데이트?\n서로의 이상적인 데이트 코스도 공유해보세요."},
    {"title": "음식 밸런스", "desc": "짜장면 vs 짬뽕? 치킨 vs 피자? 족발 vs 보쌈?\n돌아가며 출제하고 토론해보세요!"},
    {"title": "여행 밸런스", "desc": "산 vs 바다? 국내 vs 해외? 호텔 vs 에어비앤비?\n여행 스타일 차이를 알아보세요."},
    {"title": "성격 밸런스", "desc": "아침형 vs 저녁형? 계획형 vs 즉흥형?\n서로 반대라면 어떻게 맞출 수 있을까요?"},
    {"title": "미래 밸런스", "desc": "도시 생활 vs 시골 생활? 맞벌이 vs 외벌이?\n가볍게 이야기해보세요."},
    {"title": "능력 밸런스", "desc": "요리 잘하는 사람 vs 운전 잘하는 사람?\n연인에게 더 중요한 능력은?"},
    {"title": "상황 밸런스", "desc": "100일 깜짝 이벤트 vs 매일 소소한 표현?\n사랑 표현 스타일을 알아보세요."},
    {"title": "취미 밸런스", "desc": "같은 취미 공유 vs 각자 취미 존중?\n실제 경험을 나눠보세요."},
    {"title": "TMI 밸런스", "desc": "연인에게 모든 걸 공유 vs 적당한 비밀 유지?\n서로의 생각은?"}
  ]
}', 3, TRUE)
ON CONFLICT (name) DO UPDATE SET
  description = EXCLUDED.description,
  rules = EXCLUDED.rules,
  sort_order = EXCLUDED.sort_order,
  enabled = EXCLUDED.enabled;

-- 4단계: 미니게임 타임 (15분) - 함께 즐기는 시간
INSERT INTO games (name, description, rules, sort_order, enabled) VALUES
('미니게임 타임', '함께 웃으며 가까워지는 시간', '{
  "duration": 900,
  "items": [
    {"title": "손가락 숫자 게임", "desc": "동시에 한 손을 펴서 숫자를 내고, 합계를 먼저 맞히면 이기는 게임!\n3전 2선승으로 해보세요."},
    {"title": "이심전심 게임", "desc": "같은 카테고리에서 동시에 답을 말해보세요!\n주제: 과일 → 색깔 → 나라 → 연예인 → 노래"},
    {"title": "초성 퀴즈", "desc": "번갈아가며 초성 퀴즈를 내보세요!\nㅎㄱ(한강), ㅊㅋ(치킨), ㅇㅎ(영화) 등 연애/데이트 관련 단어로!"},
    {"title": "눈치 게임", "desc": "1부터 숫자를 하나씩 말하는데, 동시에 같은 숫자를 말하면 탈락!\n10까지 성공하면 대단해요."},
    {"title": "스무고개", "desc": "한 사람이 단어를 정하고, 상대방이 Yes/No 질문으로 맞혀보세요.\n주제: 음식, 동물, 유명인"},
    {"title": "끝말잇기 배틀", "desc": "특별 규칙: 3글자 이상 단어만! 5초 안에 대답 못 하면 패배.\n3판 진행해보세요."},
    {"title": "몸으로 말해요", "desc": "번갈아가며 단어를 몸으로 표현하고 맞혀보세요!\n주제: 영화 제목, 직업, 동물"},
    {"title": "라임 게임", "desc": "한 사람이 단어를 말하면 비슷한 발음의 단어로 이어가세요.\n예: 사랑 → 바람 → 나랑 → 하랑"},
    {"title": "표정 따라하기", "desc": "한 사람이 표정을 짓고, 상대가 똑같이 따라해보세요.\n가장 웃긴 표정 대결!"},
    {"title": "연상 게임", "desc": "한 단어에서 연상되는 단어를 번갈아 말해보세요.\n예: 바다 → 파도 → 서핑 → 여름 → 수박"}
  ]
}', 4, TRUE)
ON CONFLICT (name) DO UPDATE SET
  description = EXCLUDED.description,
  rules = EXCLUDED.rules,
  sort_order = EXCLUDED.sort_order,
  enabled = EXCLUDED.enabled;

-- 5단계: 마무리 포토타임 (5분) - 추억 남기기
INSERT INTO games (name, description, rules, sort_order, enabled) VALUES
('포토타임', '오늘의 추억을 남겨보세요', '{
  "duration": 300,
  "items": [
    {"title": "베스트 셀카", "desc": "오늘 만난 기념으로 함께 셀카를 찍어보세요! 최고의 각도를 찾아보세요."},
    {"title": "하트 포즈", "desc": "손가락 하트, 팔 하트, 볼 하트 등 다양한 하트 포즈로 사진을 찍어보세요!"},
    {"title": "피크닉 인증샷", "desc": "피크닉 세팅과 함께 자연스러운 인증샷을 남겨보세요."},
    {"title": "오늘의 한마디", "desc": "상대방에게 오늘 느낀 점이나 고마웠던 점을 한마디로 전해보세요."}
  ]
}', 5, TRUE)
ON CONFLICT (name) DO UPDATE SET
  description = EXCLUDED.description,
  rules = EXCLUDED.rules,
  sort_order = EXCLUDED.sort_order,
  enabled = EXCLUDED.enabled;
