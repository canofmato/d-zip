# d.zip Liquid Keyboard

현재 버전 · [Blender](crystal/crystal.blend) · [GLB](../../public/models/crystal.glb) · [Cycles 조명](../../public/models/crystal.webp) · [웹 화면](crystal/web.png)

이전 버전 · [Blender 원본](keyboard.blend) · [GLB](../../public/models/keyboard.glb) · [정면](front.png) · [측면](side.png) · [웹 기본 화면](web-idle.png) · [색소 확산](web.png)

## 실행

프로젝트 루트에서 Node 22.14와 npm으로 확인했다. 의존성이 이미 설치돼 있으면 첫 줄은 생략한다.

```sh
npm ci
npm run dev
```

기본 주소는 http://localhost:3000 이다. Main에서 사용하는 [LiquidKeyboard](../../src/components/LiquidKeyboard/index.tsx)는 클라이언트 컴포넌트다. 한 페이지에 하나를 배치한다. 화면에 보이는 동안 물리 키 입력을 받는다. 문자 입력은 저장하거나 전송하지 않는다. Shift는 누른 채로 다른 키를 입력한다. Enter는 줄을 바꾸고 최근 입력 줄을 표시한다.

## 현재 웹 모델 재생성

[build.py](crystal/build.py)는 기존 keyboard.blend의 키 배열과 글자 메시를 읽어 본체와 키캡을 새로 만든다. 별도 프로세스에서 다음 명령을 실행한다.

```sh
uv run --no-project --python 3.11 --with bpy==5.0.1 python modeling/keyboard/crystal/build.py
python3 modeling/keyboard/verify.py --crystal
```

실행하면 crystal/crystal.blend와 public/models의 crystal.glb, crystal.webp를 덮어쓴다. 수동 편집본은 따로 보관한다. DRAFT=1로 실행하면 글자를 포함한 확인용 crystal/draft.png만 생성한다.

웹에서는 글자를 별도 메시로 그린다. 조명은 글자를 제외한 Cycles 렌더를 키가 눌리기 전 위치 기준으로 투영해 실시간 굴절 및 색소와 합성한다. 화면 비율 2.2, 카메라 거리 22, 기울기 23도, 중앙의 세로 시야 5.5를 Blender와 웹에서 일치시킨다. 카메라 또는 키 배열을 바꾸면 조명도 다시 렌더링한다.

## 이전 Blender 모델 수정과 재생성

Blender 5.0.1에서 keyboard.blend를 열어 Keyboard_Root 아래의 본체와 키를 편집한다. 같은 폭의 키가 메시 데이터를 공유하므로 하나만 조형할 때는 해당 메시를 Single User로 분리한다. 각 키의 로컬 원점은 키캡 중심이다. 레터링은 키의 자식 메시이며 스페이스바는 비워 뒀다. 키 이름과 부모 관계를 유지한다. 수동으로 내보낼 때는 루트와 자손만 선택하고 glTF 2.0의 GLB, Selected Objects, +Y Up을 사용한다.

[생성 스크립트](generate.py)의 solid에서 윗면의 한쪽 축소 폭(taper), 모서리 반경(radius), 베벨(bevel)을, rows와 units에서 배열과 폭을 바꾼다. 프리뷰용 바닥과 조명은 GLB 내보내기 이후에 추가한다. 스크립트는 현재 장면을 초기화하고 원본, GLB, 정면과 측면 PNG를 덮어쓰므로 수동 편집본은 따로 저장한다. 프로젝트 루트에서 별도 프로세스로 실행한다.

```sh
blender --background --factory-startup --python modeling/keyboard/generate.py
python3 modeling/keyboard/verify.py
```

이번 제작에는 공식 Blender Python 모듈과 Cycles를 사용했다. GUI 없이 같은 환경을 만들려면 Python 3.11 가상환경에서 다음을 실행한다.

```sh
python -m pip install bpy==5.0.1
python modeling/keyboard/generate.py
```

기본 출력은 1600×900, 24 samples다. 빠른 확인에는 SCALE=50 SAMPLES=4를 환경 변수로 지정한다. 최종본은 기본값으로 다시 생성한다.

## 웹 설정

[config.ts](../../src/components/LiquidKeyboard/config.ts)에서 배경, 유리, 조명 강도, 카메라, DPR, 누름 깊이와 시간, 색소 팔레트·반경·속도·수명을 조정한다. 현재 모델의 일반 키 간격은 가로 0.975, 세로 0.92다. 키캡 높이는 0.47, 눌림 깊이는 0.18이다. 높이를 바꿀 때 glass.thickness와 motion.depth를 함께 확인한다. 배열을 바꾸면 대체 버튼과 검증 스크립트도 갱신한다.

- Scene.tsx는 GLB 형상과 로컬 좌표를 읽고 환경 맵을 구성한다. glass.ts에서 물리 재질의 굴절에 내부 반사 근사를 더한다. Three.js의 셰이더 삽입 위치와 PMREM 형식에 의존하므로 Three.js 업그레이드 후 화면을 재검증한다.
- Receiver.tsx가 본체 아래에 접촉 그림자를 한 번 생성한다. pigment.ts는 키 중심에서 굴절된 광선과 이 평면의 교점을 구하고 노이즈로 색소 경계를 변형한다. 최대 24개가 겹치며 초과 시 가장 오래된 색소부터 교체한다. 실시간 화면 공간 굴절은 다층 유리의 모든 광선 경로를 추적하지는 않는다.
- input.ts는 물리 키 코드와 포인터 ID를 구분한다. usePress.ts는 레터링을 포함한 키만 움직인다. 움직임 감소 설정에서는 즉시 눌림과 짧은 정적 색상 표시를 사용한다.
- 데스크톱 DPR 상한은 2, 모바일은 1.6이다. 화면 밖이거나 탭이 숨겨지면 프레임 루프를 중지한다. 로딩 중에는 키보드 영역을 비워 두고 첫 3D 프레임을 그린 뒤 캔버스를 표시한다. WebGL 2 미지원 또는 모델 로드 실패 시 HTML 버튼으로 입력할 수 있다.

## 검증

```sh
python3 modeling/keyboard/verify.py
node --experimental-strip-types --test modeling/keyboard/input.test.mjs
npx tsc --noEmit
npm run lint
npm run build
```

브라우저 검사는 실행 중인 서버가 필요하다. 별도 Python 환경에서 playwright==1.54.0과 Chromium을 설치한 뒤 실행한다.

```sh
python -m pip install playwright==1.54.0
python -m playwright install chromium
URL=http://127.0.0.1:3000 python modeling/keyboard/browser_test.py
```

이전 버전의 2026-12-17 검증 결과

- GLB 160,140 bytes, 독립 키 34개, 본체 1개, 레터링 33개. 메시 노드 68개, 고유 메시 39개, 인스턴스 포함 28,459 삼각형.
- 입력 단위 테스트 3개, TypeScript, ESLint, 프로덕션 빌드 통과.
- Chromium에서 클릭, 터치 에뮬레이션, 키 조합, 동시 입력, 편집, 입력 필드 포커스, GLB 요청 실패, WebGL 미지원 대체 입력 확인. 1280×820, 820×1180, 390×844, 320×568, 844×390에서 배치와 입력 확인.
- G와 H의 색소 중첩 및 소멸을 캡처로 확인했다. 연속 입력 50회 후 WebGL drawElements 호출 수가 450ms 동안 증가하지 않았다. 실기기 GPU 프레임 속도, Safari와 Firefox는 검증하지 않았다. 개발 모드에서 의존성의 THREE.Clock 폐기 예정 경고가 표시된다.
