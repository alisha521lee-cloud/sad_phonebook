# Task: 웹 기반 전화번호 관리 시스템 구현

## Phase 1 — Supabase 설정

- [ ] **T-01** Supabase 프로젝트 생성
  - supabase.com에서 새 프로젝트 생성
  - Project URL, anon key 메모

- [ ] **T-02** `contacts` 테이블 생성
  ```sql
  create table contacts (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    phone text not null,
    created_at timestamptz default now()
  );
  ```

- [ ] **T-03** RLS 공개 정책 설정
  ```sql
  alter table contacts enable row level security;

  create policy "public read"  on contacts for select using (true);
  create policy "public insert" on contacts for insert with check (true);
  create policy "public update" on contacts for update using (true);
  create policy "public delete" on contacts for delete using (true);
  ```

---

## Phase 2 — 프로젝트 초기화

- [ ] **T-04** 로컬 프로젝트 폴더 구조 생성
  ```
  sadphonebook/
  ├── index.html
  ├── style.css
  ├── app.js
  └── vercel.json   (필요 시)
  ```

- [ ] **T-05** Supabase JS SDK 로드 설정
  - `index.html`에 Supabase CDN 스크립트 태그 추가
  - `app.js` 최상단에 `createClient(URL, KEY)` 초기화 코드 작성

---

## Phase 3 — 기능 구현

- [ ] **T-06** 연락처 목록 조회
  - 페이지 로드 시 `contacts` 전체 조회 (`select *`)
  - 이름·전화번호를 테이블 또는 카드 형태로 렌더링

- [ ] **T-07** 연락처 추가
  - 이름·전화번호 입력 폼 작성
  - 빈 값 입력 시 저장 차단 (클라이언트 유효성 검사)
  - 저장 성공 후 목록 즉시 갱신

- [ ] **T-08** 연락처 수정
  - 각 항목에 수정 버튼 추가
  - 클릭 시 기존 값이 채워진 폼 표시 (인라인 또는 모달)
  - 저장 시 `update` 쿼리 실행 후 목록 갱신

- [ ] **T-09** 연락처 삭제
  - 각 항목에 삭제 버튼 추가
  - `confirm()` 다이얼로그로 이중 확인
  - 확인 시 `delete` 쿼리 실행 후 목록 갱신

---

## Phase 4 — UI/UX 다듬기

- [ ] **T-10** 반응형 레이아웃 적용
  - 모바일 기준 CSS 작성 (max-width, flexbox/grid)
  - 데스크탑에서도 깔끔하게 보이는지 확인

- [ ] **T-11** 로딩·에러 상태 처리
  - 데이터 조회 중 로딩 표시
  - Supabase 오류 발생 시 사용자에게 메시지 표시

---

## Phase 5 — 배포

- [ ] **T-12** GitHub 저장소 생성 및 코드 푸시
  ```bash
  git init
  git add .
  git commit -m "init"
  gh repo create sadphonebook --public --push
  ```

- [ ] **T-13** Vercel 프로젝트 연결
  - vercel.com에서 GitHub 저장소 import
  - Framework Preset: **Other** (정적 사이트)

- [ ] **T-14** Vercel 환경변수 등록
  | 키 | 값 |
  |----|-----|
  | `SUPABASE_URL` | Supabase 프로젝트 URL |
  | `SUPABASE_ANON_KEY` | Supabase anon key |

  > 주의: `app.js`에서 환경변수를 직접 참조할 수 없으므로, 정적 사이트라면 빌드 스크립트로 주입하거나 값을 직접 `app.js`에 하드코딩 후 `.gitignore`로 관리.

- [ ] **T-15** 배포 후 동작 검증
  - 공개 URL에서 목록 조회 확인
  - 추가 / 수정 / 삭제 동작 확인
  - 모바일 브라우저에서 레이아웃 확인

---

## 완료 기준 (Definition of Done)

- 공개 Vercel URL에서 전화번호 CRUD가 정상 동작한다.
- 로그인 없이 누구나 접근 가능하다.
- 모바일과 데스크탑 모두에서 UI가 깨지지 않는다.
