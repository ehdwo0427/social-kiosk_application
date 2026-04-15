CREATE TABLE IF NOT EXISTS games (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  rules JSONB NOT NULL DEFAULT '{}',
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sessions (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS events (
  id BIGSERIAL PRIMARY KEY,
  session_id INTEGER REFERENCES sessions(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_events_session ON events(session_id);
CREATE INDEX IF NOT EXISTS idx_events_created ON events(created_at);

-- 샘플 게임 3개 (콘텐츠 포함)
INSERT INTO games (name, description, rules) VALUES
  ('아이스브레이커', '서로 인사하고 이름 외우기', '{
    "duration": 300,
    "items": [
      {"title": "두 가지 진실 한 가지 거짓", "desc": "자기에 대한 사실 2개와 거짓 1개를 말하고, 나머지 사람들이 거짓을 맞혀보세요."},
      {"title": "만약에 게임", "desc": "만약 100만원이 생기면 뭘 할 건가요? 돌아가며 대답해보세요."},
      {"title": "첫인상 게임", "desc": "서로의 첫인상을 솔직하게 말해보세요. 의외의 반전이 있을지도!"},
      {"title": "공통점 찾기", "desc": "옆 사람과 3가지 공통점을 2분 안에 찾아보세요."},
      {"title": "나를 소개하는 세 단어", "desc": "자신을 표현하는 단어 3개를 고르고 이유를 설명해보세요."},
      {"title": "최근 빠진 것", "desc": "요즘 빠져있는 드라마, 음식, 취미 등을 공유해보세요."},
      {"title": "이상형 월드컵", "desc": "음식, 여행지, 취미 중 하나를 주제로 이상형 월드컵을 해보세요."},
      {"title": "텔레파시 게임", "desc": "하나, 둘, 셋에 같은 단어를 외쳐보세요! 주제: 과일, 라면, 여행지"},
      {"title": "밸런스 게임", "desc": "짜장면 vs 짬뽕? 산 vs 바다? 돌아가며 밸런스 질문을 내보세요."},
      {"title": "릴레이 자기소개", "desc": "앞 사람이 소개한 내용을 기억해서 반복한 뒤, 자기 소개를 추가하세요."}
    ]
  }'),
  ('보드게임 타임', '준비된 보드게임 중 선택', '{
    "duration": 1800,
    "items": [
      {"title": "스플렌더", "desc": "보석을 모아 점수를 얻는 전략 게임. 2~4인용, 약 30분 소요."},
      {"title": "러브레터", "desc": "카드 한 장으로 상대를 탈락시키는 심리전 게임. 2~4인용, 약 15분 소요."},
      {"title": "코드네임", "desc": "팀을 나눠 단어 힌트로 스파이를 찾는 추리 게임. 4인 이상, 약 20분 소요."},
      {"title": "할리갈리", "desc": "같은 과일이 5개 되면 종을 치세요! 빠른 반사신경 게임. 2~6인용."},
      {"title": "다빈치 코드", "desc": "상대방의 숫자 타일 배열을 추리하는 논리 게임. 2~4인용, 약 20분 소요."}
    ]
  }'),
  ('사진 미션', '송파 주변 명소에서 사진 찍기', '{
    "duration": 600,
    "items": [
      {"title": "석촌호수 인생샷", "desc": "석촌호수 둘레길에서 호수와 롯데타워가 함께 나오는 인생샷을 찍어보세요."},
      {"title": "올림픽공원 평화의 문", "desc": "올림픽공원 평화의 문 앞에서 단체 점프 사진을 찍어보세요."},
      {"title": "롯데월드타워 스카이뷰", "desc": "롯데월드타워가 보이는 곳에서 원근법을 이용한 재미있는 사진을 찍어보세요."}
    ]
  }')
ON CONFLICT DO NOTHING;
