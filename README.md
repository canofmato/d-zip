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

## GitHub Actions

`develop` 대상 PR과 `develop`에 대한 푸시에서 ESLint, 키보드 입력 테스트, 3D 모델 검증, 정적 빌드(TypeScript 검사 포함)를 실행합니다.

`develop`에 푸시된 커밋이 검사를 통과하면 GitHub Pages에 배포하고, 배포 주소에서 홈과 키보드 모델을 확인합니다. 저장소의 Pages 소스는 **GitHub Actions**이며, `github-pages` 환경은 `develop` 브랜치의 배포를 허용합니다.
