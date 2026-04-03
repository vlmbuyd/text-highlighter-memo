다음 순서로 `highlighter-extension/` 폴더의 유효성을 검사해줘.

1. **manifest.json** — JSON 문법 오류 확인 (`python3 -c "import json; json.load(open('highlighter-extension/manifest.json'))"`)
2. **JS 파일 문법** — content.js, popup.js 각각 `node --check` 실행
3. **필수 파일 존재 여부** — manifest.json, content.js, content.css, popup.html, popup.js, popup.css 모두 있는지 확인
4. **manifest.json 필드 검사** — manifest_version이 3인지, permissions 배열에 "storage"가 있는지, content_scripts와 action.default_popup이 정의되어 있는지 확인

각 항목마다 통과/실패를 명확히 표시하고, 실패 시 원인과 수정 방법을 알려줘.
