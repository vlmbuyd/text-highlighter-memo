크롬 익스텐션의 흔한 문제를 체크하고 디버깅 방법을 안내해줘.

**1. 코드 분석 — 흔한 버그 패턴 확인**
`highlighter-extension/` 파일들을 읽어서 아래 항목을 체크해줘:
- `chrome.storage.local` 호출에 콜백 또는 async/await가 빠진 곳
- content.js에서 `document.querySelector`를 `DOMContentLoaded` 이전에 호출하는 곳
- `<mark>` 태그 감싸기 시 이미 감싸진 노드를 중복 처리할 위험이 있는 곳
- CSS class가 `hl-` prefix 없이 너무 일반적인 이름을 사용하는 곳 (다른 페이지와 충돌 위험)

**2. 크롬 DevTools 디버깅 안내**
각 상황별 DevTools 여는 방법을 알려줘:
- **content.js 디버깅**: 페이지에서 F12 → Console 탭
- **popup.js 디버깅**: `chrome://extensions` → 익스텐션 카드의 "서비스 워커" 또는 팝업 우클릭 → 검사
- **storage 값 확인**: 페이지 Console에서 `chrome.storage.local.get(null, console.log)` 실행

**3. 체크 결과 요약**
발견된 문제는 파일명:라인번호 형식으로 알려주고, 문제가 없으면 "이상 없음"으로 표시해줘.
