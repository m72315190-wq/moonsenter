/* =========================================================================
   문스엔터 수행실적 데이터 (portfolio-data.js)
   -------------------------------------------------------------------------
   · 홈페이지의 [수행실적] 영역에 이 목록이 그대로 나타납니다. (맨 위가 먼저)
   · 실적 하나는 { ... } 하나이고, 쉼표(,)로 구분합니다.
   · 사진은 assets/ 폴더에 넣고 "assets/파일명.jpg" 처럼 적거나,
     admin.html(간편 편집기)에서 사진을 올리면 Data URL로 자동 저장됩니다.
   · gallery(추가 사진)가 2장 이상이면 대표사진 아래 썸네일과
     "사진 N장" 배지가 자동으로 표시됩니다.
   ========================================================================= */
window.PORTFOLIO_DATA = [
  {
    id: "rakseongyeon-2026",
    title: "K-뮤직축제 「락성연」",
    category: "축제",
    date: "2026.09.05",
    location: "수원남문시장 지동교",
    host: "수원시 · 수원도시재단",
    summary: "",
    points: [
      "방문객 약 10,000명",
      "트로트 · K-POP · 국악 · DJ · 힙합",
      "무대 · LED · 조명 · 음향 일괄"
    ],
    cover: "assets/pf-rak.jpg",
    gallery: []
  },
  {
    id: "volunteer-day-2026",
    title: "수원시 자원봉사자의 날",
    category: "기념식",
    date: "2026.12.03",
    location: "수원시",
    host: "수원시자원봉사센터",
    summary: "",
    points: [
      "기념식 기획 · 운영",
      "무대 · LED · 조명 · 음향 설치",
      "진행 · MC · 현장 총괄"
    ],
    cover: "assets/vol-1.webp",
    gallery: [
      "assets/vol-1.webp",
      "assets/vol-2.webp",
      "assets/vol-3.webp",
      "assets/vol-4.webp"
    ]
  }
];
