# d-zip

Next.js App Router, TypeScript, MUI를 사용하는 프로젝트입니다.

## 개발 시작

```bash
npm ci
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 엽니다.

## 프로젝트 구조

| 경로 | 용도 |
| --- | --- |
| `src/app/page.tsx` | 홈 화면 (`/`) |
| `src/app/layout.tsx` | 모든 페이지의 공통 레이아웃과 MUI 설정 |
| `src/theme.ts` | MUI 색상, 타이포그래피, 컴포넌트 테마 |
| `public/` | 이미지 등 정적 파일 |

페이지는 `src/app/<경로>/page.tsx`에 추가합니다. 여러 화면에서 쓰는 UI는 `src/components/`에 둘 수 있습니다. `@/`는 `src/`를 가리킵니다.

## 확인 명령

```bash
npm run lint
npm run build
```

## 브랜치와 배포

- 기능 PR은 `develop`을 대상으로 열고, Vercel Preview에서 확인합니다. `develop`의 브랜치 URL에서 머지된 변경 사항을 확인할 수 있습니다.
- 공개할 때는 `develop`에서 `main`으로 릴리스 PR을 엽니다. `main`에 머지하면 Vercel이 Production에 배포합니다.

GitHub Actions는 `develop`과 `main`을 대상으로 하는 PR과 두 브랜치의 푸시에서 ESLint, 키보드 입력 테스트, 3D 모델 검증, Next.js 빌드(TypeScript 검사 포함)를 실행합니다. `main`에 머지하려면 **Validate and build** 검사를 통과해야 합니다.
