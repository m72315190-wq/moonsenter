/* =========================================================================
   문스엔터 홈페이지 기본 데이터 (site-data.js)
   -------------------------------------------------------------------------
   · 이 파일의 내용이 홈페이지(index.html)의 기본 화면이 됩니다.
   · 문구를 직접 고치고 싶다면 아래 값을 바꿔 저장해도 되고,
     admin.html(문스엔터 간편 편집기)에서 클릭으로 편집한 뒤
     [site-data.js 다운로드]로 받은 파일로 이 파일을 덮어쓰면 됩니다.
   · 글자를 바꿀 때는 따옴표(" ") 안의 내용만 바꾸세요.
   · 줄임표(…) 나 쉼표를 지우지 않도록 주의하세요.
   ========================================================================= */
window.SITE_DATA = {
  /* ---------- 브랜드 ---------- */
  brand: {
    name: "문스엔터",
    nameEn: "MOON'S ENTER",
    tagline: "EVENT · RENTAL · CASTING",
    logo: "assets/logo.webp",        /* 푸터에 쓰는 전체 로고 */
    mark: "assets/logo-mark.webp"    /* 헤더에 쓰는 달·마이크 심볼 */
  },

  /* ---------- 회사 정보 ---------- */
  company: {
    ceo: "문수랑",
    bizNo: "486-70-00662",
    address: "경기도 수원시 권선구 권중로 31, 307동 106호",
    phone: "010-7231-5190",
    email: "feel71@hanmail.net",
    certLine: "여성기업 확인 · 경기지방중소벤처기업청"
  },

  /* ---------- 견적 문의 수신 이메일 ---------- */
  quoteEmail: "feel71@hanmail.net",

  /* ---------- 히어로(첫 화면) ---------- */
  hero: {
    eyebrow: "EVENT · RENTAL · CASTING",
    titleLine1: "무대 위의 순간,",
    titleLine2: "문스엔터가 완성합니다",
    titleHighlight: "문스엔터",         /* 두 번째 줄에서 골드색으로 강조할 단어 */
    subtitle: "행사기획 · LED · 무대조명 · 음향 · 연예인 섭외 · 렌탈 원스톱",
    btnSecondary: "수행실적 보기",      /* 왼쪽 테두리 버튼 */
    btnPrimary: "무료견적보내기",        /* 오른쪽 골드 버튼 */
    background: "assets/hero-stage.jpg"
  },

  /* ---------- 핵심 지표 4개 ---------- */
  metrics: [
    { value: "10,000+", label: "락성연 축제 방문객" },
    { value: "5개",      label: "장르 공연 동시 운영" },
    { value: "원스톱",   label: "기획부터 철수까지" },
    { value: "여성기업", label: "중소벤처기업청 인증" }
  ],

  /* ---------- 서비스 6종 ---------- */
  services: {
    eyebrow: "SERVICES",
    title: "필요한 모든 것, 한 번에",
    lead: "행사기획부터 LED · 무대조명 · 음향 · 임대 · 출연진 섭외까지, 한 팀이 처음부터 끝까지 책임집니다.",
    items: [
      { icon: "calendar", title: "행사 기획·대행", desc: "축제 · 기념식 · 기업행사", image: "assets/svc-plan.jpg" },
      { icon: "screen",   title: "LED 스크린",     desc: "무대 · 야외 대형 LED",      image: "assets/svc-led.jpg" },
      { icon: "light",    title: "무대·조명",       desc: "트러스 · 무빙라이트",        image: "assets/svc-light.jpg" },
      { icon: "sound",    title: "음향",            desc: "라인어레이 · 콘솔 운영",     image: "assets/svc-sound.jpg" },
      { icon: "tent",     title: "행사용품 임대",   desc: "천막 · 테이블 · 의자",       image: "assets/svc-rental.jpg" },
      { icon: "mic",      title: "연예인·출연진 섭외", desc: "가수 · DJ · 국악 · 공연팀", image: "assets/svc-cast.jpg" }
    ]
  },

  /* ---------- 왜 문스엔터인가 ---------- */
  why: {
    eyebrow: "WHY MOON'S",
    title: "왜 문스엔터인가",
    lead: "공공행사부터 지역 축제까지, 수많은 현장을 직접 운영해 온 팀입니다.",
    items: [
      { title: "공공행사 수행 경험", desc: "수원시 · 재단 용역 수행" },
      { title: "전담 PM 1:1",        desc: "상담부터 철수까지 한 명이 책임" },
      { title: "안전관리 체계",       desc: "사전점검 · 동선 · 비상대응" },
      { title: "여성기업 인증",       desc: "공공구매 우대 대상" }
    ],
    cert: {
      title: "여성기업 확인서",
      issuer: "중소벤처기업청 · 경기지방중소벤처기업청",
      button: "여성기업 확인서 크게 보기",
      image: "assets/women-cert.webp"
    }
  },

  /* ---------- 수행실적 영역 제목 (목록은 portfolio-data.js) ---------- */
  portfolio: {
    eyebrow: "PORTFOLIO",
    title: "현장이 말해줍니다",
    lead: "기획부터 무대 · LED · 조명 · 음향, 철수까지 직접 진행한 현장입니다."
  },

  /* ---------- 진행과정 5단계 ---------- */
  process: {
    eyebrow: "PROCESS",
    title: "문의부터 철수까지 5단계",
    lead: "복잡한 준비는 문스엔터가 맡고, 담당자는 일정만 알려주세요.",
    items: [
      { title: "상담",        desc: "일정 · 규모 확인" },
      { title: "기획안",      desc: "콘셉트 · 프로그램" },
      { title: "견적",        desc: "항목별 투명 견적" },
      { title: "설치·리허설", desc: "사전 안전점검" },
      { title: "운영·철수",   desc: "원상복구까지" }
    ]
  },

  /* ---------- FAQ 5개 ---------- */
  faq: {
    eyebrow: "FAQ",
    title: "궁금한 점, 미리 답해드려요",
    lead: "더 궁금한 점은 전화나 견적 문의로 편하게 물어보세요.",
    items: [
      { q: "장비만 따로 렌탈할 수 있나요?", a: "네. LED, 조명, 음향, 천막 등 필요한 장비만 단품 렌탈 가능합니다." },
      { q: "견적은 얼마나 걸리나요?", a: "행사 일정과 규모를 알려주시면 영업일 기준 1~2일 내 안내드립니다." },
      { q: "수원 외 지역도 가능한가요?", a: "경기 전 지역과 서울·수도권은 물론 지방 행사도 진행합니다." },
      { q: "공공기관 계약도 가능한가요?", a: "여성기업 확인서를 보유하고 있어 수의계약 등 공공구매 절차에 대응 가능합니다." },
      { q: "출연진 섭외도 해주나요?", a: "가수, DJ, 국악, 댄스팀 등 행사 성격에 맞춰 섭외부터 진행까지 맡습니다." }
    ]
  },

  /* ---------- 견적 문의 ---------- */
  contact: {
    eyebrow: "CONTACT",
    title: "행사 날짜만 알려주세요",
    lead: "1~2일 내 맞춤 견적을 드립니다.",
    eventTypes: ["축제·지역행사", "기념식·시상식", "기업행사", "장비 렌탈만", "기타"],
    submitLabel: "무료 견적 요청하기",
    note: "입력하신 내용은 견적 안내 목적으로만 사용됩니다."
  },

  /* ---------- 푸터 · 모바일 하단 바 ---------- */
  footer: {
    copyright: "© 2026 문스엔터. All rights reserved.",
    adminLabel: "관리자 편집"
  },
  mobileBar: {
    call: "전화하기",
    quote: "무료 견적"
  }
};
