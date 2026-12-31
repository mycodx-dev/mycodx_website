# CES 2027 랜딩페이지 관리

## 접속 경로

- 개발: `npm run dev` → `http://localhost:5173/ces`
- 배포 후 고정 QR 주소: `https://mycodx.com/ces`
- `/ces/`, `/ces?utm_source=qr`도 지원하며 canonical 주소는 항상 `/ces`입니다.
- GitHub의 `main` 브랜치에 반영하면 Vercel의 `mycodx-website` 프로젝트가 운영 배포를 시작합니다.

## 구조

기존 React 19 · TypeScript · Vite · React Router 구조를 유지합니다. `/ces` 직접 접속은 `ces/index.html`과 `src/ces.tsx`를 사용하는 별도 진입점입니다. 홈 애니메이션, 뉴스 API, 다국어 초기화, 외부 폰트와 기존 공통 스타일을 불러오지 않습니다. 기존 사이트 내부 라우팅에서도 같은 `Ces` 컴포넌트를 사용할 수 있으며, 공통 헤더·푸터 대신 전용 레이아웃을 표시합니다.

CSS는 `ces-` 접두사로 제한했습니다. 실제 로고와 기존 제품 사진의 비율을 유지하면서 여백 제거·축소·WebP 압축을 적용했습니다. 사용한 로고·제품 이미지·리플렛 표지의 합계는 약 110KB입니다. 새로운 제품 성능·임상 결과는 추가하지 않았습니다.

공식 이메일·전화번호는 기존 홈페이지의 `src/locales/en.json` → `footer.email`, `footer.phone`에서 읽습니다. 해당 정보를 수정하면 CES 페이지에도 반영됩니다.

## 리플렛 등록·교체

현재 제공받은 `MycoDx 3단 리플렛_CES.pdf` 원본을 아래 위치에 등록했습니다.

```text
public/ces/mycodx-ces-brochure.pdf
```

1. 같은 파일명으로 PDF를 교체합니다. 현재 원본은 2페이지, 약 11.3MB입니다.
2. 표지 내용이 바뀌면 `public/ces/brochure-cover.webp`도 새 표지로 교체합니다. 현재 이미지는 PDF 첫 페이지의 오른쪽 표지 패널이며, 크기는 240×509px입니다.
3. `npm run build` 후 기존 방식으로 재배포합니다. QR 주소는 바뀌지 않습니다.

파일명을 변경하려면 `src/content/ces.json`의 `brochure`를 수정합니다. URL에는 `public`을 붙이지 않습니다.

```json
"brochure": {
  "src": "/ces/mycodx-brochure-v2.pdf",
  "downloadName": "MycoDx-CES-2027-Brochure.pdf"
}
```

`src`는 실제 파일의 공개 경로이고, `downloadName`은 방문자가 저장할 때 사용할 파일명입니다. 파일명을 버전별로 바꾸면 이전 파일의 브라우저 캐시도 피할 수 있습니다. 리플렛을 잠시 숨길 때는 `"brochure": null`로 지정합니다.

`View Brochure`는 새 탭에서 브라우저 기본 PDF 뷰어를 사용합니다. 페이지에 큰 PDF를 삽입하지 않아 모바일에서 별도의 중첩 스크롤이 생기지 않습니다. `Download PDF`는 같은 출처의 파일에 `download` 속성을 사용합니다. iOS에서 PDF가 미리보기로 열리면 공유 메뉴의 파일 저장 기능을 사용할 수 있습니다.

## 외부 카탈로그

MycoDx 리플렛과 영상 아래에 GenesGen의 영문 카탈로그를 `External resource`로 구분해 표시합니다. `View Catalog`를 누르면 새 탭에서 PDF가 열립니다. 다운로드 버튼으로도 같은 원본을 저장할 수 있습니다.

교체할 때는 `public/ces/`에 PDF와 표지 이미지를 넣고 `src/content/ces.json`의 `externalCatalog`에서 제목(`title`), PDF 경로(`src`), 표지 경로(`cover`), 저장 파일명(`downloadName`)을 갱신합니다. `externalCatalog`를 `null`로 설정하면 페이지에서 해당 영역을 숨깁니다. 파일 공개도 중단하려면 배포 대상에서 PDF와 표지를 함께 제거합니다.

## 홍보영상 등록·교체

제공받은 `MycoDx_Video_audio.mp4`의 웹용 최적화본을 `public/ces/mycodx-product.mp4`에 등록했습니다. 전체 길이 약 3분 5초, 1920×1080 · 30fps · H.264이며 원본 AAC 오디오를 재인코딩 없이 보존했습니다. 원본 약 259.7MB를 약 25.7MB로 압축하고 빠른 시작(fast start)을 적용했습니다. 원본 파일은 변경하지 않았습니다.

첫 화면에는 영상 시작 부분의 MycoDx 로고 장면을 추출한 `public/ces/video-poster.webp`(1280×720)를 표시합니다. 0초 프레임은 검은 화면이므로 로고가 보이는 1초 지점을 사용합니다. 썸네일 하단의 재생 버튼을 누르면 영상이 처음부터 재생됩니다.

1. 교체할 브라우저용 영상을 `public/ces/`에 넣습니다. 현재 경로는 `public/ces/mycodx-product.mp4`입니다.
2. `src/content/ces.json`의 `video`를 다음처럼 수정합니다.
3. 빌드하고 재배포합니다.

```json
"video": {
  "src": "/ces/mycodx-product.mp4",
  "poster": "/ces/video-poster.webp"
}
```

지원 응답 형식은 `video/mp4`, `video/webm`입니다. iOS Safari와 Android Chrome의 공통 재생을 위해 H.264 영상·AAC 오디오를 담은 MP4를 사용하고, 웹용으로 압축하며 빠른 시작(fast start)을 적용하는 것이 좋습니다. 실제 배포 파일로 두 기기의 재생을 확인해야 합니다.

포스터는 등록되어 있습니다. 영문 자막·대본 파일이 준비되면 선택 항목을 추가할 수 있습니다. **실제 파일이 존재하는 항목만 추가하세요.**

```json
"video": {
  "src": "/ces/mycodx-product.mp4",
  "poster": "/ces/video-poster.webp",
  "captions": "/ces/mycodx-product-en.vtt",
  "transcript": "/ces/mycodx-product-transcript.txt"
}
```

- `poster`: 작은 WebP/JPEG 이미지.
- `captions`: WebVTT 형식의 영문 자막. 음성이나 중요한 소리가 있는 영상에는 자막을 함께 등록합니다.
- `transcript`: 열람 가능한 대본 파일. 영상의 중요한 시각 정보도 설명하면 접근성을 높일 수 있습니다.
- 영상 교체 시 `src`와 관련 자막·대본·포스터를 함께 갱신합니다. 숨길 때는 `video`를 `null`로 되돌립니다.

페이지는 영상에 `preload="none"`, `playsInline`을 사용합니다. 처음에는 포스터 이미지만 표시하며 자동 재생은 하지 않습니다. 사용자가 썸네일의 `Play product video` 버튼을 누를 때 처음으로 `src`를 설정하고 기본 재생 컨트롤을 표시하며 재생을 시도합니다. 브라우저가 재생을 제한하면 기본 컨트롤로 재생할 수 있습니다. 포스터가 없는 영상은 기존 재생 버튼만 표시합니다. 재생 오류에는 재시도 안내를 표시합니다.

## 파일 누락·네트워크 실패

자료 확인에는 본문을 받지 않는 `HEAD` 요청만 사용합니다. 실제 파일의 MIME 형식을 확인하고 404, 빈 파일, SPA HTML 대체 응답을 거릅니다. 파일이 없으면 다운로드·열람·재생 버튼을 숨깁니다. 일시적인 통신 실패에는 `Try again`을 표시합니다. 확인 요청의 제한 시간은 10초입니다.

자료 경로는 같은 도메인의 `/ces/` 아래로 제한됩니다. 인증과 별도 로그인은 사용하지 않습니다. 최초 화면에서는 PDF·영상 본문을 전송하지 않습니다. 자료 확인 중에는 확인 안내가 표시됩니다.

## SEO 및 배포

`src/content/ces.json`에서 `title`, `description`, `canonical`, `image`를 관리합니다. Vite가 초기 HTML에 title, canonical, robots, Open Graph, Twitter 태그를 넣으므로 JavaScript를 실행하지 않는 공유 미리보기에서도 영문 정보가 제공됩니다. 사이트 내부 이동 시에는 `CesMeta`가 같은 설정을 적용하고 다른 페이지로 이동할 때 이전 상태를 복원합니다.

`vercel.json`에는 `/ces`, `/ces/` → `/ces/index.html` 규칙을 기존 SPA 규칙 앞에 추가했습니다. 다른 호스팅으로 이전할 경우에도 이 규칙과 정적 파일 우선 제공을 유지해야 합니다. `/ces`는 `public/sitemap.xml`에 포함되어 있습니다. 전시가 끝나도 이 경로를 삭제하거나 연도별 경로로 바꾸지 마세요.

## 검증

- `npm run build`, `npm run lint`, `npm test` 통과. 전체 테스트 114개 성공.
- Chrome에서 320·390·768·1440px 레이아웃 확인, 가로 넘침 및 깨진 이미지 없음, 링크 터치 영역 최소 44px.
- 첫 접속의 PDF·영상 GET 요청 없음, 외부 폰트·뉴스 API 요청 없음.
- 초기 HTML의 영문 SEO/OG, PDF 응답, 실제 다운로드의 원본 일치, 새 탭 열람, 이메일·전화번호 링크 확인.
- 배포용 빌드에서도 `/ces`, `/ces/`, 추적 쿼리가 붙은 `/ces`의 직접 접속과 초기 메타데이터 확인. 홈 번들·테스트 영상이 CES 페이지에 포함되지 않음을 확인.
- 기존 홈·제품 페이지 이동, 사이트 내부 `/ces` 진입 및 복귀 시 공통 레이아웃·메타데이터 확인.
- 파일이 없는 HTML 대체 응답, 일시적인 서버 실패와 재시도 검증.
- 임시 영상으로 클릭 전 본문 요청 없음, 클릭 후 인라인 재생 확인. 테스트 영상은 검증 후 삭제합니다.
- 2026-12-28 등록 영상: 배포용 빌드의 Chrome 1440·390px 화면에서 클릭 전 영상 GET 요청 없음, 클릭 후 Full HD 인라인 재생·오디오 디코딩·가로 넘침 없음 확인. 전체 파일 디코딩 검사 통과, 원본과 최적화본의 AAC 오디오 패킷 해시 일치, MP4 fast start 확인.
- 결과·스크린샷: `output/ces-review/`.

로컬 Chrome의 모바일 화면 모사를 사용했습니다. 배포 후에는 운영 도메인에서 PDF 열람과 다운로드를 확인합니다. 실제 iOS Safari·Android 단말에서는 영상의 코덱·자막·용량도 확인해야 합니다.

## 변경 파일 목록

| 파일 | 용도 |
| --- | --- |
| `ces/index.html` | CES 전용 HTML 진입점 |
| `src/ces.tsx` | 독립적인 React 초기화 |
| `src/pages/Ces.tsx` | 영문 랜딩페이지·영상 플레이어 |
| `src/styles/ces.css` | 전용 반응형 스타일 |
| `src/content/ces.json` | PDF·영상·SEO 설정 |
| `src/components/common/CesMeta.tsx` | 사이트 내부 이동 시 메타데이터 관리 |
| `src/hooks/useCesMedia.ts` | 파일 확인 상태·타임아웃·재시도 |
| `src/services/cesMedia.ts` | 본문 전송 없는 파일 확인 |
| `src/routes/AppRoutes.tsx` | `/ces` 지연 로드 라우트 |
| `src/components/layouts/Layout.tsx` | CES 전용 레이아웃 분기 |
| `vite.config.ts` | 두 HTML 진입점 빌드·메타데이터·로컬 경로 처리 |
| `vercel.json` | 고정 URL 제공 규칙 |
| `public/sitemap.xml` | CES 주소 등록 |
| `public/ces/mycodx-ces-brochure.pdf` | 제공된 리플렛 원본 |
| `public/ces/genesgen-mini-catalog-2023-en.pdf` | GenesGen 영문 카탈로그 원본 10쪽, 약 2.2MB |
| `public/ces/genesgen-catalog-cover.webp` | 카탈로그 첫 페이지로 만든 표지 미리보기 |
| `public/ces/mycodx-product.mp4` | 제공된 홍보영상의 Full HD 웹용 최적화본, 원본 오디오 보존 |
| `public/ces/video-poster.webp` | 영상에서 추출한 재생 전 미리보기 이미지 |
| `public/ces/brochure-cover.webp` | 리플렛 표지 미리보기 |
| `public/ces/mycodx-logo.webp` | 기존 `src/assets/logo/mycodx-wordmark.png` 최적화본 |
| `public/ces/inoculation.webp` | 기존 `public/products/automated-inoculation-preview.webp` 최적화본 |
| `public/ces/incubation.webp` | 기존 `public/products/automated-incubation-open.png` 최적화본 |
| `public/ces/culture-plate.webp` | 기존 `public/products/culture-plate-preview.webp` 최적화본 |
| `tests/cesMedia.test.mjs` | 자료 누락·파일 형식·통신 실패 테스트 |
| `docs/ces-landing-page.md` | 이 운영 문서 |
| `output/ces-review/*` | 화면 및 검증 결과 |

작업 시작 전에 존재했던 홈 화면·헤더·애니메이션·패키지 관련 수정 사항은 이번 변경 목록에 포함하지 않았으며 그대로 유지했습니다.
