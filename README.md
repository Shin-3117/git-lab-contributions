# GitLab Contribution Viewer

GitLab의 contribution 데이터를 가져와 시각화하는 도구입니다.

## 기능

1. **GitLab API를 통한 데이터 수집**: 모든 contribution 이벤트를 가져와 JSON 파일로 저장
2. **캘린더 뷰**: GitHub 스타일의 contribution 캘린더
3. **레포지토리별 뷰**: 각 레포지토리별 contribution을 캘린더로 표시
4. **일자별 차트**: 날짜별 contribution 수를 막대 그래프로 표시

## 설치 및 설정

1. 의존성 설치:
```bash
npm install
```

2. `.env` 파일 생성:
```bash
cp .env.example .env
```

3. `.env` 파일에 GitLab 토큰 설정:
```
GITLAB_TOKEN=your_personal_access_token
GITLAB_URL=https://gitlab.com
```

### GitLab 토큰 발급 방법

1. GitLab에 로그인
2. Settings → Access Tokens 메뉴로 이동
3. 토큰 이름 입력 (예: "Contribution Viewer")
4. 스코프 선택: `read_api`, `read_user`
5. Create personal access token 클릭
6. 생성된 토큰을 `.env` 파일에 복사

## 사용 방법

### 1. Contribution 데이터 가져오기

```bash
npm run fetch
```

이 명령어는:
- GitLab API를 통해 모든 contribution 이벤트를 가져옵니다
- 프로젝트 정보를 가져옵니다
- 데이터를 `contributions.json` 파일로 저장합니다

### 2. 시각화 웹 페이지 실행

```bash
npm start
```

또는 직접:
```bash
npx http-server -p 8080
```

브라우저에서 `http://localhost:8080` 접속 후:
1. "Load contributions.json" 버튼 클릭
2. `contributions.json` 파일 선택
3. 다양한 탭에서 데이터 확인:
   - **Calendar View**: 전체 contribution 캘린더
   - **By Repository**: 레포지토리별 contribution (클릭 시 해당 레포 캘린더 표시)
   - **Daily Chart**: 날짜별 contribution 차트

## 파일 구조

```
.
├── .env.example           # 환경 변수 예시 파일
├── .env                   # 환경 변수 파일 (생성 필요)
├── package.json           # 프로젝트 설정 및 의존성
├── fetchContributions.js  # GitLab API 데이터 수집 스크립트
├── index.html             # 시각화 웹 페이지
├── contributions.json     # 수집된 데이터 (자동 생성)
└── README.md             # 이 파일
```

## contributions.json 구조

```json
{
  "user": {
    "id": 123,
    "username": "username",
    "name": "Full Name"
  },
  "fetchedAt": "2024-01-01T00:00:00.000Z",
  "totalEvents": 1234,
  "totalProjects": 10,
  "byDate": {
    "2024-01-01": {
      "count": 5,
      "events": [...]
    }
  },
  "byRepository": {
    "group/project": {
      "count": 100,
      "dates": {
        "2024-01-01": {
          "count": 5,
          "events": [...]
        }
      }
    }
  },
  "rawEvents": [...],
  "projects": [...]
}
```

## 주요 기능 설명

### Calendar View
- GitHub 스타일의 contribution 그래프
- 날짜별 활동량을 색상으로 표시 (초록색 계열)
- 마우스 호버 시 해당 날짜의 상세 정보 표시

### By Repository
- 레포지토리 목록을 contribution 수 기준으로 정렬
- 각 레포지토리 카드 클릭 시 해당 레포만의 캘린더 표시
- 레포지토리별 활동 패턴 확인 가능

### Daily Chart
- Chart.js를 사용한 막대 그래프
- 날짜별 contribution 수를 시각적으로 표시
- 활동 추세 파악 용이

## 문제 해결

### "GITLAB_TOKEN not found" 오류
- `.env` 파일이 존재하는지 확인
- `.env` 파일에 `GITLAB_TOKEN` 값이 올바르게 설정되었는지 확인

### "401 Unauthorized" 오류
- GitLab 토큰이 유효한지 확인
- 토큰에 필요한 권한(`read_api`, `read_user`)이 있는지 확인

### 데이터가 표시되지 않음
- `contributions.json` 파일이 존재하는지 확인
- 웹 페이지에서 올바른 JSON 파일을 로드했는지 확인
- 브라우저 콘솔에서 에러 메시지 확인
