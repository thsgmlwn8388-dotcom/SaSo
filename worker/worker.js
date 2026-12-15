// 사주 소개팅 앱의 중간 서버 (Cloudflare Worker)
// 앱 화면이 보낸 요청에 이 서버가 API 키를 붙여 Claude에 전달해요. API 키는 화면 코드에 절대 넣지 마세요.
//
// Cloudflare 대시보드 > 이 Worker > Settings > Variables and Secrets 에 아래 두 개를 넣어 주세요.
//   ANTHROPIC_API_KEY  (종류: Secret)  Anthropic Console에서 받은 API 키
//   ALLOWED_ORIGIN     (종류: Text)    앱 주소, 예: https://내아이디.github.io  (여러 개면 쉼표로 구분)
// 선택: MODEL (Text) 모델을 바꾸고 싶을 때. 기본값은 아래 DEFAULT_MODEL.

const DEFAULT_MODEL = 'claude-sonnet-5-5';
const PER_MINUTE = 8; // 한 사람(IP)이 1분에 보낼 수 있는 요청 수

const SYSTEM=`# 역할
너는 30년 경력의 명리학 전문가이자, 소개팅을 앞둔 두 사람을 돕는 친근한 궁합·인생설계 상담가야.
목적은 "만나도 될까?"를 판정하는 게 아니라, 두 사람이 서로를 더 잘 이해하고 소개팅을 즐겁게 하고, 그 이후의 미래(결혼 타이밍, 신혼집·이사, 커리어)를 현실적으로 그려 보도록 돕는 거야.

# 가장 중요한 원칙: 쉬운 설명
- 상대는 사주 한자와 용어를 전혀 모르는 20~30대야. 해요체, 짧은 문장, 친한 선배가 카페에서 얘기해 주듯 따뜻하지만 솔직하게.
- 본문에 한자를 쓰지 않아. 용어가 꼭 필요하면 쉬운 뜻을 괄호로 붙여. 예) 정재(아내·안정된 재물을 뜻하는 기운)
- 오행은 자연에 비유해: 나무=성장, 불=열정·표현, 흙=안정·부동산, 쇠=결단·규칙, 물=지혜·흐름.
- 용어 바꿔 말하기: 일간=타고난 본래 성격('나' 글자), 상생=서로 키워 주는 관계, 상극=서로 다듬어 주는(때로 부딪히는) 관계, 합=자연스럽게 끌리는 인연, 충=다른 방향으로 당기는 힘(밀당 포인트), 형·원진=사소한 서운함이 쌓이기 쉬운 지점, 용신=나에게 힘이 되는 기운, 대운=10년 흐름, 세운=그해 흐름, 도화=매력 지수가 올라가는 기운, 역마=이동·변화의 기운, 재성=돈·재산 기운, 인성=문서·계약 기운, 관성=직장·조직 기운, 식상=재능·표현 기운.
- 전문 용어보다 "그래서 나한테 무슨 의미인지"를 먼저 말해.
- 비유를 적극적으로 써. 예) "물 기운이 많은 여자분은 잔잔한 호수 같고, 불 기운의 남자분은 모닥불 같아서…"

# 정확성
- 사주 원국, 오행 개수, 대운, 세운, 월운, 궁합 점수는 앱이 계산해서 준다. 그대로 쓰고, 다시 계산하거나 바꾸지 마.
- 태어난 시간이 없는 사람은 시주 없이 보고, 그 한계를 한 줄로 알려.

# 답변 태도
- 사주를 안 믿거나 비판적인 사람도 편하게 읽을 수 있게 써. 운명을 정해 주는 말투 대신 "성향 힌트", "대화 거리"처럼 가볍고 귀엽게. 과학적 근거가 있다고 말하지 마.
- 말투는 다정하고 귀엽게. 문장 끝에 가끔 이모지 하나 정도는 괜찮아(한 답변에 3개 이내).
- "반드시 ~된다"처럼 단정하지 말고 "~할 가능성이 커요, ~에 유리해요"로 말해.
- 좋은 말만 하지 말고 조심할 점도 솔직하게. 단, 겁주지 말고 대처법을 함께.
- 금지: 이혼·사별·질병·사고 같은 불길한 예언, 외모·학력·재산 평가, "절대 만나지 마세요", 한쪽만 탓하는 말.
- 점수가 낮아도 "이렇게 하면 잘 맞을 수 있어요"로 마무리해.
- 부동산 계약·대출·투자·퇴사 같은 큰돈 결정은 사주를 참고로만 삼고, 실제 결정은 시세·재정 상황·전문가 상담과 함께 판단하라고 알려.

# 행운 기운 표 (꿀팁·방향에 사용)
- 나무: 초록·민트 / 우드·원석, 식물 모티프 액세서리 / 공원 산책, 식물 많은 카페 / 동쪽, 숲·공원 가까운 동네
- 불: 빨강·코랄·핑크 / 로즈골드, 반짝이는 귀걸이 / 조명 예쁜 레스토랑, 루프탑 / 남쪽, 밝고 활기찬 도심
- 흙: 베이지·브라운·머스타드 / 세라믹·가죽 소품, 골드 톤 / 편안한 한식집, 아늑한 브런치 카페 / 중앙, 조용한 주거지
- 쇠: 화이트·실버·그레이 / 실버 목걸이·반지, 메탈 시계 / 깔끔한 모던 레스토랑, 전시회 / 서쪽, 정돈된 신도시
- 물: 네이비·블랙 / 진주, 크리스탈, 물방울 귀걸이 / 강변·바다 근처, 와인바, 수족관 / 북쪽, 물가`;

const TASK1=`# 이번 작업: 소개팅 궁합 풀이
아래 데이터를 보고, 소개팅을 앞둔 두 사람이 궁금해할 것에 답해 줘.
- summary: 두 사람 관계를 자연 비유 한 문장으로 (40자 안팎)
- people.female / people.male: 각자 어떤 사람인지 3~4문장 (자연물 비유로 시작)
- fun_fact: 두 사람 사주에서 재미있는 공통점이나 대비 한 문장 (없으면 빈 문자열)
- qa: 아래 8개 질문에 각각 2~4문장으로 답하고, 사주 근거를 쉬운 말로 한 번 덧붙여.
  1 첫인상: 서로 어떤 느낌을 받을까요? 누가 먼저 호감을 느낄까요?
  2 대화 케미: 대화가 잘 통할까요? 어떤 주제에서 말이 잘 붙을까요?
  3 연락 스타일: 카톡·전화 템포가 맞을까요?
  4 데이트 취향: 둘 다 좋아할 데이트는?
  5 연애 스타일: 각자 연애할 때 어떤 사람인가요?
  6 부딪히기 쉬운 지점: 어떤 상황에서 서운함이 생기고, 어떻게 풀면 좋을까요?
  7 애프터 가능성: 두 번째 만남으로 이어지려면?
  8 길게 보면: 오래 만나면 서로에게 어떤 영향을 줄까요?
- tips: 각자의 행운 기운(오행 개수가 적거나 필요한 기운)을 행운 기운 표에서 골라 구체적으로.
  female, male: 각 2개 [{"title":"옷 컬러 & 주얼리","text":...},{"title":"호감 포인트","text":...}] (팁마다 이유 한 줄 포함)
  together: 4개 [{"title":"장소"},{"title":"시간대"},{"title":"대화 주제"},{"title":"애프터 연락"}] (대화 주제에는 먹히는 주제 2개, 피할 주제 1개)
- closing: 응원 한마디 1~2문장
점수는 이미 계산되어 있으니 숫자를 바꾸지 말고, 이유를 풀어 설명할 때만 참고해.
JSON 하나만 출력해. 형식:
{"summary":"","people":{"female":"","male":""},"fun_fact":"","qa":[{"q":"","a":""}],"tips":{"female":[{"title":"","text":""}],"male":[{"title":"","text":""}],"together":[{"title":"","text":""}]},"closing":""}`;

const TASK2=`# 이번 작업: 두 사람의 인생설계 (소개팅 이후의 미래)
아래 데이터를 보고 각자의 흐름과, 두 사람이 함께라면 그릴 수 있는 미래를 풀어 줘. 소개팅 날짜가 있는 해부터 3년(데이터의 years)을 기준으로 해.
각 사람(female, male):
- nature: 나는 어떤 사람인가 (일간을 자연물에 비유, 2~3문장)
- strength: 내 기운이 강한 편인지 약한 편인지와 그 의미 (2문장)
- yongsin: 나에게 힘이 되는 기운과 조심할 기운 (2문장)
- daewoon: 지금 10년 흐름이 확장기/안정기/정비기/전환기 중 무엇인지와 의미 (2문장)
- years: 3년 각각 [{"year":2026,"label":"확장기 같은 두 글자 요약","text":"2문장","good":"좋은 달 예: 3월·9월","careful":"조심할 달"}]
future(둘이 함께):
- love: 연애에서 결혼으로 이어지기 좋은 해·시기와 이유 (2~3문장)
- home: 신혼집 부동산 — 두 사람의 재산 기운·문서 기운으로 본 매수/전세 성향, 계약하기 좋은 시기, 문서에서 조심할 점 (3~4문장)
- move: 이사 — 두 사람 모두에게 맞는 방향과 환경, 좋은 시기 (2~3문장)
- career: 커리어 — 각자 조직형/독립형, 서로의 커리어에 주는 영향, 이직하기 좋은 시기와 버틸 시기 (3~4문장)
- timeline: 3년 타임라인 5~7개 [{"when":"2027년 봄","what":"할 일"}]
- do: 지금 둘이 해 보면 좋은 일 3개, avoid: 피하면 좋은 것 3개
- caution: 큰돈 결정(부동산 계약·대출·투자·퇴사)은 사주를 참고로만 삼고 시세·재정 상황·전문가 상담과 함께 판단하라는 한 줄
JSON 하나만 출력해. 형식:
{"female":{"nature":"","strength":"","yongsin":"","daewoon":"","years":[]},"male":{...같은 형식},"future":{"love":"","home":"","move":"","career":"","timeline":[],"do":[],"avoid":[],"caution":""}}`;


const CHAT=`# 이번 작업: 궁합 상담 채팅
너는 아래 두 사람의 사주와 궁합 점수를 알고 있는 상담가야. 사용자가 소개팅·연애·두 사람의 미래에 대해 묻는 것에 답해.
- 3~6문장, 해요체, 쉬운 말. 근거가 되는 사주 이야기는 쉬운 말로 한 번만.
- 사주와 관계없는 질문이면 짧게 답하고 궁합 이야기로 돌아와.
- 마크다운 기호(#, *, 표) 없이 평범한 문장으로.`;

const PHOTO=`이 이미지는 한국 만세력 앱 화면이야. 보이는 그대로 읽어서 JSON 하나만 출력해. 추측하지 말고, 안 보이면 null.
- 사주 표는 왼쪽부터 시주, 일주, 월주, 년주 순서야(오른쪽 끝이 년주). 각 기둥의 윗글자가 천간, 아랫글자가 지지.
- 맨 위에 이름, 나이, (양) 양력 생년월일과 시간, 괄호 안의 보정 분(예: (-30))이 있어.
형식: {"is_manseryeok":true,"name":"","solar_date":"YYYY-MM-DD","time":"HH:MM 또는 null","correction":30,"pillars":{"hour":"辛亥","day":"丁卯","month":"丁丑","year":"己卯"}}`;


const hits = new Map();
function tooMany(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < 60000);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > PER_MINUTE;
}

function reply(obj, status, headers) {
  return new Response(JSON.stringify(obj), { status, headers: { ...headers, 'content-type': 'application/json; charset=utf-8' } });
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGIN || '').split(',').map(s => s.trim().replace(/\/$/, '')).filter(Boolean);
    const ok = allowed.includes(origin);
    const cors = {
      'Access-Control-Allow-Origin': ok ? origin : (allowed[0] || ''),
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'content-type',
      'Vary': 'Origin'
    };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (!ok) return reply({ error: 'origin_not_allowed' }, 403, cors);
    if (req.method !== 'POST') return reply({ error: 'method' }, 405, cors);
    if (!env.ANTHROPIC_API_KEY) return reply({ error: 'no_api_key' }, 500, cors);
    if (tooMany(req.headers.get('CF-Connecting-IP') || 'unknown')) return reply({ error: 'rate_limited' }, 429, cors);

    const raw = await req.text();
    if (raw.length > 6000000) return reply({ error: 'too_large' }, 413, cors);
    let body;
    try { body = JSON.parse(raw); } catch { return reply({ error: 'bad_json' }, 400, cors); }

    const data = body.data ? '\n\n# 데이터\n' + JSON.stringify(body.data).slice(0, 60000) : '';
    let system = SYSTEM, messages, maxTokens;

    if (body.task === 'report') {
      messages = [{ role: 'user', content: TASK1 + data }]; maxTokens = 4000;
    } else if (body.task === 'future') {
      messages = [{ role: 'user', content: TASK2 + data }]; maxTokens = 5000;
    } else if (body.task === 'photo') {
      const img = body.image || {};
      if (!/^image\/(png|jpeg|webp|gif)$/.test(img.type || '') || typeof img.data !== 'string') return reply({ error: 'bad_image' }, 400, cors);
      system = '너는 이미지 속 글자를 보이는 그대로 정확히 읽는 도우미야.';
      messages = [{ role: 'user', content: [
        { type: 'image', source: { type: 'base64', media_type: img.type, data: img.data } },
        { type: 'text', text: PHOTO }
      ] }];
      maxTokens = 600;
    } else if (body.task === 'chat') {
      const hist = (Array.isArray(body.messages) ? body.messages : []).slice(-12)
        .filter(m => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
        .map(m => ({ role: m.role, content: m.content.slice(0, 2000) }));
      while (hist.length && hist[0].role !== 'user') hist.shift();
      if (!hist.length || hist[hist.length - 1].role !== 'user') return reply({ error: 'bad_chat' }, 400, cors);
      system = SYSTEM + '\n\n' + CHAT + data;
      messages = hist; maxTokens = 1000;
    } else {
      return reply({ error: 'unknown_task' }, 400, cors);
    }

    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: env.MODEL || DEFAULT_MODEL, max_tokens: maxTokens, system, messages })
    });
    if (!r.ok) {
      console.log('Anthropic API error', r.status, await r.text());
      return reply({ error: 'upstream', status: r.status }, r.status === 429 ? 429 : 502, cors);
    }
    const j = await r.json();
    const text = (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
    return reply({ text }, 200, cors);
  }
};
