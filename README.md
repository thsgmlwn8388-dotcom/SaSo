# 사주 소개팅 💞

믿거나 말거나, 우리 둘의 설렘 지수.
만세력 캡처 두 장을 넣으면 궁합 점수, 케미 리포트, 미래 일기, 고민 상담을 보여 주는 웹앱이에요.
Claude 계정이 없는 사람도 링크만 있으면 쓸 수 있어요.

## 어떻게 돌아가나요

```
친구 폰 (앱 화면, GitHub Pages)
   │  사주 계산·점수는 폰 안에서 바로 계산
   │  이야기(리포트·미래·상담·사진 읽기)만 요청
   ▼
중간 서버 (Cloudflare Worker)  ← API 키는 여기에만 숨겨 둬요
   ▼
Claude API (Anthropic)
```

## 폴더 구성

| 경로 | 내용 |
|---|---|
| `docs/` | 앱 화면. GitHub Pages가 이 폴더를 그대로 보여 줘요 |
| `docs/config.js` | 중간 서버 주소를 적는 곳 (3단계에서 수정) |
| `worker/worker.js` | 중간 서버 코드. Cloudflare에 붙여 넣어요 (GitHub에는 안 올려도 돼요) |

---

## 준비물

- GitHub 계정 (무료)
- Cloudflare 계정 (무료)
- Anthropic Console 계정과 결제 수단: Claude API는 쓴 만큼 요금이 나가요

---

## 1단계. Claude API 키 받기

1. [console.anthropic.com](https://console.anthropic.com)에 가입하고 로그인해요.
2. 결제(Billing) 메뉴에서 크레딧을 충전해요.
3. **사용 한도(Limits)를 꼭 정해 두세요.** 친구들이 많이 써도 정해 둔 금액 이상은 나가지 않아요.
4. API Keys 메뉴에서 키를 만들고 복사해 둬요. `sk-ant-...`로 시작하는 긴 글자예요.
   - 이 키는 비밀번호예요. 카톡, 깃허브, `config.js`에 절대 붙여 넣지 마세요.

## 2단계. 중간 서버 만들기 (Cloudflare Worker)

1. [dash.cloudflare.com](https://dash.cloudflare.com)에 로그인하고 **Workers & Pages**에서 새 Worker를 만들어요.
   - 이름 예시: `saju-sogaeting`
2. 처음 나오는 기본 코드를 배포한 뒤 **코드 편집(Edit code)**을 눌러요.
3. 이 폴더의 `worker/worker.js` 내용을 전부 복사해서 덮어쓰고 **배포(Deploy)**해요.
4. Worker의 **Settings → Variables and Secrets**에 아래 두 개를 추가해요.

   | 이름 | 종류 | 값 |
   |---|---|---|
   | `ANTHROPIC_API_KEY` | Secret | 1단계에서 받은 API 키 |
   | `ALLOWED_ORIGIN` | Text | `https://내깃허브아이디.github.io` |

   - `ALLOWED_ORIGIN`에는 저장소 이름이나 마지막 `/`를 붙이지 않아요.
   - 이 값 덕분에 내 앱이 아닌 다른 사이트는 이 서버를 쓸 수 없어요.
5. Worker 주소를 복사해 둬요. 예: `https://saju-sogaeting.내이름.workers.dev`

## 3단계. 앱 화면 올리기 (GitHub Pages)

1. GitHub에서 **New repository**를 눌러 새 저장소를 만들어요.
   - 이름 예시: `saju-sogaeting`
   - 공개(Public)로 만들어요. 무료 계정은 공개 저장소에서 Pages를 쓸 수 있어요.
2. **Add file → Upload files**를 눌러 이 폴더의 `docs` 폴더와 `README.md`를 끌어다 놓고 **Commit**해요.
3. 저장소에서 `docs/config.js`를 열고 연필 모양 아이콘으로 수정해요.
   ```js
   window.API_URL = 'https://saju-sogaeting.내이름.workers.dev';
   ```
   2단계에서 복사한 주소로 바꾸고 Commit해요.
4. 저장소의 **Settings → Pages**에서 아래처럼 설정하고 Save해요.
   - Source: Deploy from a branch
   - Branch: `main`
   - 폴더: `/docs`
5. 1~2분 뒤 `https://내깃허브아이디.github.io/saju-sogaeting/`으로 들어가면 앱이 열려요. 🎉

## 4단계. 폰 홈 화면에 앱처럼 추가하기

- **아이폰**: 사파리로 앱 주소 열기 → 공유 버튼 → **홈 화면에 추가**
- **안드로이드**: 크롬으로 앱 주소 열기 → 오른쪽 위 ⋮ → **홈 화면에 추가** 또는 **앱 설치**

## 카톡으로 공유하기

앱 주소를 카톡으로 보내면 끝이에요. 받는 사람은 가입이나 로그인 없이 바로 쓸 수 있어요.

> 💞 우리 둘, 잘 맞을까? 만세력 캡처 두 장이면 끝!
> https://내깃허브아이디.github.io/saju-sogaeting/

---

## 요금 관리 팁

- 리포트, 미래 일기, 상담 답변, 사진 읽기를 한 번씩 할 때마다 API 요금이 조금씩 나가요. 사주 계산과 점수는 폰에서 하니까 무료예요.
- Anthropic Console에서 정한 **사용 한도**가 가장 확실한 안전장치예요.
- 서버는 한 사람(IP)당 1분에 8번까지만 받아요. `worker.js` 맨 위의 `PER_MINUTE`로 바꿀 수 있어요.
- 더 저렴하게 쓰고 싶으면 Worker 변수에 `MODEL` = `claude-haiku-5-5`를 추가해요. 이야기 품질은 조금 단순해질 수 있어요.

## 안 될 때

| 화면에 나오는 말 | 확인할 것 |
|---|---|
| "서버 주소(config.js)가 설정되지 않아서…" | `docs/config.js`에 Worker 주소를 넣었는지 |
| "이야기를 가져오지 못했어요" | `ALLOWED_ORIGIN`이 `https://아이디.github.io` 형식인지(끝에 `/` 없이), API 키를 Secret으로 넣었는지, 크레딧이 남았는지 |
| "요청이 많아요" | 1분에 8번 넘게 눌렀거나 API 사용 한도에 닿은 경우 |
| 앱을 고쳤는데 예전 화면이 나와요 | 새로고침을 두 번 하거나, 홈 화면 앱을 지웠다가 다시 추가 |

Cloudflare의 Worker 화면에서 **Logs**를 켜면 에러 내용을 볼 수 있어요.

## 개인정보 안내

- 생년월일, 시간, 만세력 사진은 이야기를 만들 때만 중간 서버를 거쳐 Claude API로 보내져요.
- 이 코드는 어디에도 저장하지 않아요. 앱 화면도 아무것도 저장하지 않아요.
- 여러 사람에게 공개해서 운영한다면, 앱 첫 화면이나 공유 글에 위 내용을 짧게 안내해 주세요.

## (선택) 앱스토어에 올리고 싶다면

이 웹앱을 [Capacitor](https://capacitorjs.com)로 감싸면 안드로이드·아이폰 앱으로 만들 수 있어요.
안드로이드는 GitHub Actions로 설치 파일(APK)을 자동으로 만들 수 있고, 아이폰은 Mac과 애플 개발자 계정이 필요해요.
