배포용 zip 파일을 생성해줘.

**1. 사전 검증**
먼저 `/validate` 수준의 검사를 빠르게 실행해서 문제가 없는지 확인해줘.
문제가 있으면 패키징을 중단하고 수정 방법을 알려줘.

**2. zip 생성**
아래 명령어로 불필요한 파일을 제외하고 패키징해줘:
```bash
cd [프로젝트 루트] && zip -r highlighter-extension-v1.0.zip highlighter-extension/ \
  --exclude "*.DS_Store" \
  --exclude "*/.git/*" \
  --exclude "*/node_modules/*" \
  --exclude "*/.claude/*"
```

**3. 결과 확인**
생성된 zip 파일의 크기와 포함된 파일 목록을 `unzip -l` 로 출력해줘.

**4. 크롬 웹 스토어 업로드 안내**
배포하려면:
1. [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole) 접속
2. "새 항목" 클릭 → zip 파일 업로드
3. 스토어 등록 정보(설명, 스크린샷) 작성 후 제출

생성된 파일 경로를 마지막에 알려줘.
