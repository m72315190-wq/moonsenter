# 문스엔터 홈페이지 (`moonsenter.com`) — 사용 설명서

수원 행사기획·LED·무대조명·음향·연예인 섭외·렌탈 회사 **문스엔터**의 공식 홈페이지입니다.
서버·월 결제 없이 동작하는 **정적 웹사이트**라서 GitHub Pages, Cloudflare Pages, Vercel 같은 무료 호스팅에 그대로 올려 쓸 수 있습니다.

---

## 1. 폴더 안에 들어 있는 것

| 파일 | 하는 일 |
| --- | --- |
| `index.html` | 홈페이지 본문 (기본 내용이 미리 채워져 있음) |
| `styles.css` | 디자인(색·글꼴·반응형) |
| `script.js` | 화면 그리기, 사진 크게 보기, 견적 폼, 히어로 파티클 애니메이션 |
| `site-data.js` | **문구 데이터** — 회사 정보, 히어로 문구, 핵심 지표, 서비스, 강점, 진행과정, FAQ, 견적 이메일(`quoteEmail`) |
| `portfolio-data.js` | **수행실적 목록** — 행사명, 분류, 날짜, 장소, 주최, 핵심 내용, 사진 |
| `admin.html` (+ `admin.css`, `admin.js`) | **문스엔터 간편 편집기** — 클릭으로 내용·사진 편집 |
| `assets/` | 로고, 배경, 서비스 사진, 수행실적 사진, 여성기업 확인서 등 모든 이미지 |
| `preview-*.png` | 확인용 스크린샷 (홈페이지에는 필요 없음) |

> 모든 문구와 사진은 `site-data.js` / `portfolio-data.js` 두 파일에 모여 있습니다.
> 그래서 **홈페이지 화면은 이 두 파일만 바꾸면 그대로 바뀝니다.**

### 내 컴퓨터에서 먼저 보기

`moonsenter-site` 폴더에서 아래 명령을 실행한 뒤, 브라우저에서 `http://localhost:8000` 을 엽니다.

```bash
python3 -m http.server 8000
```

- 홈페이지: `http://localhost:8000/` 또는 `index.html`
- 간편 편집기: `http://localhost:8000/admin.html`

(끝낼 때는 터미널에서 `Ctrl + C`)

---

## 2. 방법 ① — 간편 편집기 `admin.html` 로 직접 고치기

1. `admin.html` 을 엽니다. (로컬 서버 주소 `http://localhost:8000/admin.html`, 또는 배포된 사이트의 `/admin.html`)
2. 위쪽 탭에서 고칠 곳을 고릅니다.
   - **① 수행실적** — `＋ 실적 추가` / `수정` / `삭제`, ↑ ↓ 로 순서 바꾸기, `사진 올리기` 로 대표 사진·추가 사진 넣기(여러 장은 한 번에 선택 가능)
   - **② 기본정보·히어로** — 회사 정보, 첫 화면 문구·버튼 문구, 견적 받을 이메일, 견적 폼 선택지, 모바일 하단 바 문구
   - **③ 지표·서비스·강점·FAQ** — 핵심 지표, 서비스 6종, 강점 4개, 진행과정, FAQ의 문구·사진·순서·추가·삭제
3. 고친 뒤 **`변경사항 저장`** 을 누릅니다.
   - 저장한 내용은 **이 컴퓨터의 브라우저(localStorage)에 먼저** 반영됩니다.
   - **`미리보기`** 를 누르면 홈페이지가 새 창에서 열리고, 맨 위에 *“편집 중인 내용을 미리 보고 있습니다”* 배너가 보입니다.
4. 모든 방문자에게 공개하려면 **④ 내려받기·백업** 탭에서
   - **`portfolio-data.js 다운로드`** → 받은 파일을 `moonsenter-site/portfolio-data.js` 에 덮어쓰기
   - **`site-data.js 다운로드`** → 받은 파일을 `moonsenter-site/site-data.js` 에 덮어쓰기
   - (또는 받은 파일 두 개를 똑똑이에게 그대로 보내 주셔도 됩니다.)
5. 실수했을 때는 같은 탭의 **`JSON 백업 다운로드`**(백업) / **`JSON 불러오기`**(복원) / **`기본값으로 되돌리기`** 를 쓰면 됩니다.

> ⚠️ **꼭 알아 두세요**
> - 편집기 저장은 서버가 아니라 **그 브라우저에만** 됩니다. 다른 기기·다른 사람에게는 위 4번의 파일을 배포해야 보입니다.
> - `admin.html` 에는 비밀번호가 없습니다. 주소를 아는 사람은 누구나 열 수 있으니, 주소를 널리 알리지 말아 주세요. (필요하면 나중에 호스팅 쪽 접근 제한을 걸 수 있습니다.)
> - 사진을 올리면 가로 1200px·JPG로 **자동 축소**되어 저장됩니다. 사진이 아주 많으면 브라우저 저장 공간이 부족해질 수 있으니, 그때는 `JSON 백업`을 남기고 사진 수를 줄여 주세요.

---

## 3. 방법 ② — 똑똑이에게 말로 맡기기

편집기를 쓰지 않고 채팅으로 말해도 됩니다. 예를 들면:

- “수행실적에 ○○ 축제 추가해줘. 날짜는 2027년 5월 5일, 장소는 수원역 광장, 주최는 수원시야. 사진은 이거야.”
- “FAQ에 ‘주차는 되나요?’ 질문 추가해줘. 답변은 ‘행사장 인근 공영주차장을 이용하시면 됩니다.’야.”
- “히어로 제목 문구를 이렇게 바꿔줘: …”
- “이번에 찍은 현장 사진 올려서 자랑거리에 추가해줘.”

똑똑이가 `site-data.js` / `portfolio-data.js`를 고쳐 주고, 확인용 화면을 보여 줍니다.
**외부 배포·도메인 연결**처럼 되돌리기 힘든 일은 먼저 물어본 뒤에 진행합니다.

---

## 4. 방법 ③ — 무료 호스팅 배포와 `moonsenter.com` 연결 (아직 하지 않음)

> 지금은 아직 배포하지 않았습니다. 완성된 화면을 확인받은 뒤 진행합니다.

### 추천: Cloudflare Pages (무료, 커스텀 도메인·HTTPS 무료)

1. Cloudflare 계정 → **Workers & Pages → Create → Pages → Upload assets**
2. 프로젝트 이름 예: `moonsenter` 로 정하고, `moonsenter-site` 폴더 안의 파일을 통째로 끌어다 올립니다.
   - (`preview-*.png`, `README.md`, `admin.html` 등은 올려도 되고 빼도 됩니다. `index.html`, `styles.css`, `script.js`, `site-data.js`, `portfolio-data.js`, `assets/` 는 반드시 포함)
3. 배포가 끝나면 `https://moonsenter.pages.dev` 같은 임시 주소가 생깁니다.
4. **Custom domains → Set up a custom domain** 에서 `moonsenter.com` 입력 → Cloudflare가 안내하는 DNS 레코드를 가비아(My가비아 → 도메인 관리 → DNS 관리)에 넣습니다.
   - 일반적으로 `@`(루트)는 Cloudflare Pages 주소로 연결하는 **A 레코드/ALIAS(CNAME flattening)**, `www`는 `moonsenter.pages.dev` 로 가는 **CNAME** 레코드 1개를 추가합니다. (화면에 나오는 값을 그대로 넣으면 됩니다.)
   - DNS가 반영되면 HTTPS 인증서가 자동으로 발급됩니다.

### 다른 선택지

- **GitHub Pages**: 저장소를 만들고 이 폴더를 push → Settings → Pages 에서 배포 → Custom domain 에 `moonsenter.com` 입력 → 가비아 DNS에 `A` 레코드 4개(`185.199.108.153` ~ `.111.153`)와 `www` CNAME(`<아이디>.github.io`) 추가.
- **Vercel**: 프로젝트 Import → Domains 에 `moonsenter.com` 추가 → 가비아 DNS에 안내된 레코드 추가.

> 도메인(`moonsenter.com`)은 가비아에 등록되어 있고, 호스팅과 DNS 연결만 남아 있습니다.
> DNS 변경은 사이트가 완성되고 사용자 확인을 받은 뒤에 진행합니다.

---

## 5. 견적 문의 메일 설정 메모

- 견적 폼은 서버 없이 **① 받은 내용을 클립보드에 자동 복사** + **② 메일 앱(`mailto:`) 열기** 방식으로 동작합니다. 받는 주소는 `site-data.js`의 `quoteEmail`(현재 `feel71@hanmail.net`)입니다.
- 나중에 자동 전송(서버 접수)을 쓰고 싶다면 `script.js` 맨 위의 `FORMSPREE_URL` 에 Formspree 주소를 넣으면 됩니다. 비워 두면 지금 방식 그대로 동작합니다.
