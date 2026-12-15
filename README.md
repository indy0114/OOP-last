# 포트폴리오 프로젝트 탐색 개선

객체지향프로그래밍 최종 과제 · 설동환

[GitHub Pages에서 실행](https://indy0114.github.io/OOP-last/#projects) · [개선 전 스냅샷](https://github.com/indy0114/OOP-last/tree/383b4e922a0c2da82ae278cb70836436552e5777) · [변경 비교](https://github.com/indy0114/OOP-last/compare/383b4e922a0c2da82ae278cb70836436552e5777...main)

## 개선한 기능

1차 포트폴리오의 Projects 섹션은 `App.jsx`의 객체 배열을 읽어 모든 카드를 표시했다. 목록을 기술별로 좁힐 수 없었고, 필수 항목이나 중복 ID를 확인하는 규칙도 없었다. 프로젝트를 찾기 쉽게 제목·설명·기술 태그 키워드 검색과 기술 태그 필터를 추가했다. 두 조건을 함께 설정하면 모두 만족하는 카드만 표시한다.

기존 프로젝트 네 개의 제목, 설명, 표시 순서와 저장소 링크를 유지했다. `Working...`에는 기술 태그가 없으므로 빈 배지를 제거했다. 링크가 있는 두 항목은 클릭 가능한 카드로, 링크가 없는 두 항목은 일반 카드로 표시한다.

## 객체의 책임과 협력

| 구성 | 관리하는 정보 | 담당하는 동작 |
| --- | --- | --- |
| [`Project`](src/projects/ProjectCatalog.js) | ID, 제목, 설명, 태그, 선택 링크 | 생성할 때 공백 필드와 잘못된 링크를 거부하고 태그를 정리한다. `matches()`는 자신의 콘텐츠가 검색어와 지정 태그에 일치하는지 판단한다. |
| [`ProjectCatalog`](src/projects/ProjectCatalog.js) | 생성 순서대로 보관한 Project 객체와 기술 태그 목록 | 데이터로 Project를 만들고 중복 ID를 거부한다. `find()`는 조건을 정리하고 등록된 태그인지 검증한 다음 각 Project에 일치 여부를 물어 결과 배열을 반환한다. |
| [`ProjectBrowser` · `ProjectCard`](src/projects/ProjectBrowser.jsx) | React가 관리하는 현재 검색어와 선택 태그 | 입력이 바뀌면 `find()`를 호출하고 결과 카드, 개수 또는 빈 결과 메시지를 표시한다. Clear filters는 두 입력을 비운다. |

예를 들어 사용자가 Technology에서 `Node.js`를 고르고 `study resources`를 입력하면, `ProjectBrowser`가 두 입력을 `catalog.find()`에 전달한다. `ProjectCatalog`가 각 항목의 `matches()`를 호출한다. 해당 태그를 보유하고 설명에 검색어도 포함한 `N-CUBE-2025 summer project`만 화면에 표시된다.

## 설계 결정

1. **캡슐화와 합성으로 데이터 규칙을 관리했다.** Project의 필드는 `#`로 감싸고 태그 배열은 동결했다. ProjectCatalog가 Project들을 보유하며 목록 전체에 적용되는 ID 유일성 규칙을 관리한다. 기존 배열을 그대로 조회하는 방식보다 클래스 코드가 늘었지만, 항목 규칙을 화면과 분리해 Node에서 검증할 수 있다. 카드마다 필요한 데이터와 일치 판단이 같아 한 Project 타입을 사용했다.
2. **React는 현재 입력을 보관하고 카탈로그는 원본 목록에서 조회한다.** 화면에 표시된 목록을 다시 필터링하는 방식은 조건을 풀 때 이전 결과를 복구해야 한다. `find()`는 항상 전체 목록을 조회해 새 배열을 반환하므로 조건을 해제하면 등록 순서대로 카드가 돌아온다. 입력이 바뀔 때마다 항목을 순회하므로 목록이 아주 커지면 검색 빈도나 인덱스를 검토할 수 있다.

## 동작 확인

`npm test`로 [자동 테스트 7개](test/project-catalog.test.js)를 실행했다. 아래 실제 결과는 Node.js 22 환경에서 확인했다.

| 구분 | 입력·요청 | 예상 결과 | 실제 확인 결과 |
| --- | --- | --- | --- |
| 기존 동작 | 조건 없이 조회 | 4개가 원래 순서로 나오고 링크 구성이 유지됨 | QUIZZLY, N-CUBE, Logue, Working 순서 및 두 저장소 URL과 나머지 두 항목의 링크 없음 확인 |
| 정상 | `  StuDy ReSouRCes ` 검색, ` Node.JS ` 태그 | 대소문자와 앞뒤 공백을 무시해 N-CUBE만 반환 | N-CUBE 1개 반환 |
| 경계 · 상태 유지 | `zzzz` 검색 후 조건 해제 | 결과가 비었다가 원래 4개로 복원 | 0개 확인 후 4개 복원 및 순서 일치 |
| 잘못된 조건 | `Rust` 태그로 조회한 다음 FastAPI로 조회 | 등록되지 않은 태그는 거부되고 유효한 조회는 성공 | `RangeError` 발생 후 QUIZZLY 1개 반환 |
| 잘못된 데이터 | 공백 제목, 빈 태그, 상대 링크 또는 중복 ID | 생성 시 거부 | 각 요청에서 `TypeError` 확인 |
| 확장 | 테스트 데이터에 Python 태그를 가진 샘플 추가 | Python을 태그로 선택할 수 있고 해당 항목만 반환 | 태그 후보에 Python이 한 번 추가되고 샘플 1개 반환 |

공개 GitHub Pages를 Chrome에서 열어 다음 순서로 확인했다. [배포 실행 결과](https://github.com/indy0114/OOP-last/actions/runs/49484446714)

| 브라우저 조작 | 예상 결과 | 실제 확인 결과 |
| --- | --- | --- |
| Technology에서 `Node.js` 선택 | 해당 태그를 가진 카드 2개 | N-CUBE, Logue 표시 |
| Search projects에 ` StuDy ReSouRCes ` 입력 | 두 조건을 만족하는 카드 1개 | N-CUBE만 표시 |
| 검색어를 `zzzz`로 변경 | 카드 0개 및 안내 문구 | `No projects match your filters.` 표시 |
| Clear filters 클릭 | 검색어와 태그를 비우고 목록 복원 | 두 입력 초기화 및 원래 순서로 카드 4개 표시 |

## 실행 및 수정

Node.js 22.12 이상을 사용한다. 로컬에서 아래 명령을 실행한 뒤 터미널에 표시된 주소를 연다.

```bash
npm ci
npm run dev
```

`npm test`로 객체 규칙을 확인하고 `npm run build`로 `dist/`를 생성한다. GitHub Pages의 게시 소스는 GitHub Actions이며, main 변경 시 [배포 워크플로](.github/workflows/deploy.yml)가 테스트, 빌드, 게시를 실행한다.

새 프로젝트는 [`project-data.js`](src/projects/project-data.js)에 고유 `id`, `title`, `description`을 담은 객체 하나를 추가한다. `tags` 배열과 HTTPS `link`는 필요할 때 지정한다. 카탈로그가 목록과 태그 선택지를 생성하고 기존 카드 컴포넌트가 표시한다.

기존 UI와 콘텐츠의 출처는 [1차 제출 포트폴리오](https://github.com/indy0114/portfolio-2026/tree/8f2cef67785f91318ad25be0e8f898a7728a1bba)다. 배포 설정은 [GitHub Pages 게시 소스 문서](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)를 참고했다.
