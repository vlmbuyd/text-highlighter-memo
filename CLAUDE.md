# Text Highlighter & Memo — Chrome Extension

## 프로젝트 개요
웹 페이지에서 텍스트를 드래그로 선택하면 4가지 색상으로 하이라이트하고 메모를 저장하는 크롬 익스텐션.

## 파일 구조
```
highlighter-extension/
├── manifest.json       # Manifest V3
├── content.js          # 하이라이트/메모 UI 로직 (모든 페이지에 inject)
├── content.css         # 툴바, 하이라이트, 툴팁 스타일
├── popup.html          # 익스텐션 팝업 UI
├── popup.js            # 팝업 데이터 로딩/삭제 로직
└── popup.css           # 팝업 스타일
```

## 핵심 기술
- **Manifest V3** 사용 (chrome.storage.local, content scripts)
- **chrome.storage.local** 키: `"highlights"` — 배열로 전체 관리
- **데이터 스키마**: `{ id, url, text, color, memo, timestamp }`

## 작업 실패 처리 규칙

### 무한루프 방지
- 동일한 작업이 **3번 연속 실패**하면 즉시 작업을 중단한다
- 사용자에게 실패 원인과 시도한 방법을 요약해서 보고한다
- 다음 단계를 어떻게 진행할지 사용자에게 직접 물어보고 지시를 받는다
- 사용자 확인 없이 같은 방법을 반복하거나 변형하여 재시도하지 않는다

## 규칙 (Rules)

### 코드 스타일
- `var` 사용 금지, `const`/`let` 사용
- 함수는 화살표 함수보다 named function 선호 (디버깅 용이)
- DOM 조작은 vanilla JS만 사용 (라이브러리 금지)
- CSS class prefix: `hl-` (다른 페이지 스타일과 충돌 방지)

### Chrome Extension 규칙
- `chrome.storage.local` 읽기/쓰기는 항상 콜백 또는 async/await 사용
- content.js에서 전역 변수 최소화 — IIFE 또는 모듈 패턴 사용
- 팝업에서 현재 탭 URL 조회 시 `chrome.tabs.query` 사용

### 하이라이트 복원
- 페이지 로드 시 `DOMContentLoaded` 이벤트에서 복원
- 텍스트 검색은 `TreeWalker`로 텍스트 노드 순회

## 검증 방법
1. `chrome://extensions` → "압축 해제된 확장 프로그램 로드" → `highlighter-extension/` 선택
2. 페이지에서 텍스트 드래그 → 툴바 노출 확인
3. 색상 선택 → 메모 입력 → 저장 → 하이라이트 적용 확인
4. 페이지 새로고침 → 하이라이트 복원 확인
5. 팝업에서 목록 표시 및 삭제 확인
