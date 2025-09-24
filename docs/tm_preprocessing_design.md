## GOMMS TM 제목 전처리·군집·집계 설계서

### 목적
- 운전원이 자연어로 작성한 `dep_trouble_memo`의 `TM제목`을 표준 라벨과 클러스터로 정규화하여, 다발성 이슈를 안정적으로 “집계 가능한 데이터”로 전환한다.
- 검색(RAG)은 보조 수단일 뿐, 최종적으로는 `cluster_id`와 `canonical_key` 중심의 집계 테이블을 1급 시민으로 운영한다.

참고 링크: [Supabase 대시보드(프로젝트 스키마)](https://supabase.com/dashboard/project/xgdvbtzbcatzikghnpgg/editor/68711?schema=public)

---

### 핵심 요약
- 입력: `dep_trouble_memo("TM번호", equipment_number, TM제목)`
- 출력(영속 저장): `dep_tm_preprocessed(행 단위 매핑)`, `dep_tm_clusters(클러스터 단위 메타)`
- 처리 파이프라인: 규칙기반 정규화 → Dify LLM 구조화 → 클러스터 매핑(동일 canonical → 재사용, 근접 유사 → 제안/승인) → 저장 → 집계/검색
- 스케줄링/실행: 실시간(트리거+pg_net) 또는 배치(pg_cron), 재처리/버저닝 지원

---

### 데이터 모델

1) 클러스터 메타: `public.dep_tm_clusters`
- 집계의 기본 단위. 사람이 이해 가능한 대표 표현(`canonical_key`)을 유니크 키로 운영
- 잠금(`locked`)으로 운영자가 병합/분할 안정적으로 수행

```sql
create extension if not exists pgcrypto; -- gen_random_uuid()
create extension if not exists vector;   -- 임베딩 선택
create extension if not exists pg_trgm;  -- 텍스트 유사 검색 보조
create extension if not exists unaccent; -- 악센트 제거

create table if not exists public.dep_tm_clusters (
  cluster_id uuid primary key default gen_random_uuid(),
  canonical_key text not null unique,
  taxonomy_path text[],              -- 예: {Pump, Line, Filter}
  centroid_embedding vector(1536),   -- 선택
  locked boolean default false,
  model_version text,
  prompt_version text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists tm_cluster_canonical_trgm
  on public.dep_tm_clusters using gin (canonical_key gin_trgm_ops);
-- 선택: kNN 검색
create index if not exists tm_cluster_embed_hnsw
  on public.dep_tm_clusters using hnsw (centroid_embedding vector_l2_ops);
```

2) 전처리 결과(행 단위): `public.dep_tm_preprocessed`
- 각 TM의 표준화/라벨링 결과와 클러스터 매핑을 영속 저장

```sql
create table if not exists public.dep_tm_preprocessed (
  id uuid primary key default gen_random_uuid(),
  tm_number bigint not null
    references public.dep_trouble_memo("TM번호") on delete cascade,
  equipment_number bigint
    references public.dep_equipment_master(equipment_number) on delete set null,

  title_raw text not null,
  title_clean text,

  canonical_key text not null,
  cluster_id uuid not null references public.dep_tm_clusters(cluster_id) on delete restrict,

  intent_type text,                 -- symptom | request
  component text,
  symptom text,
  failure_mode text,
  action_required boolean,
  severity text,                    -- low | medium | high

  embedding vector(1536),           -- 선택(검색 보조)

  status text not null default 'processed',
  model_version text,
  prompt_version text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists tm_pre_cluster_idx on public.dep_tm_preprocessed(cluster_id);
create index if not exists tm_pre_canonical_trgm
  on public.dep_tm_preprocessed using gin (canonical_key gin_trgm_ops);
create index if not exists tm_pre_title_trgm
  on public.dep_tm_preprocessed using gin (title_clean gin_trgm_ops);
-- 선택: kNN 검색
create index if not exists tm_pre_embed_hnsw
  on public.dep_tm_preprocessed using hnsw (embedding vector_l2_ops);
```

3) 선택 테이블
- 동의어 사전: `public.tm_synonyms(term text primary key, canonical_term text, source text, updated_at timestamptz)`
- 운영자 피드백: `public.tm_feedback(id uuid pk, preprocessed_id uuid fk, field text, from_value jsonb, to_value jsonb, reason text, user_id uuid, approved boolean, created_at timestamptz)`

---

### 처리 파이프라인(End-to-End)

0) 추출 & 큐잉
- 신규/변경된 `dep_trouble_memo` 행을 감지하여 처리 대기
- 실시간: DB 트리거 → `pg_net`로 Dify Flow HTTP 호출 또는 Supabase Edge Function 호출
- 배치: `pg_cron`으로 미처리 건 스캔 후 N건씩 처리

1) 규칙기반 정규화
- 전처리 규칙(예): 소문자화, 다중 공백 정리, 특수문자 제거, 단위/숫자 표준화, unaccent, 내부 사전(`tm_synonyms`) 치환
- 결과: `title_clean`

2) Dify LLM 구조화
- 입력: `title_clean`, `equipment_number`(+옵션: 설비명/시스템명)
- 출력(JSON): `canonical_key`, `intent_type`, `component`, `symptom`, `failure_mode`, `action_required`, `severity`
- 품질: `model_version`, `prompt_version` 함께 기록

3) 클러스터 매핑
- 1차: 동일 `canonical_key` 존재 시 해당 `cluster_id` 사용
- 2차: 없으면 임베딩 근접(임계값) 클러스터 제안 → 운영자 승인 시 병합, 미승인 시 신규 클러스터 생성
- 3차: `locked=true`인 클러스터는 자동 병합 금지(운영 보호)

4) 저장
- `tm_preprocessed`에 결과 upsert(결정론 저장)
 - 신규 클러스터는 `dep_tm_clusters` insert 후 재사용

5) 피드백 루프(선택)
- 운영자가 `canonical_key`/라벨 수정 → 기존 행 재매핑(스플릿/머지 이력 관리)

---

### Dify 설계(Flow 기준)

앱 타입: Flow

입력 변수
- `title_raw: string`
- `equipment_number: number | null`
- 선택: `equipment_name: string`, `system_name: string`

노드 구성(권장)
1) Function: Normalize
   - JavaScript 노드로 간단한 정규화 수행(소문자, 공백·기호 정리, 단위 표준화)
   - 또는 LLM Prompt로 규칙기반 정규화 지시
2) Tool/DB Lookup(옵션)
   - `tm_synonyms`에서 용어 치환
3) LLM: Structure
   - 지시어: 아래 프롬프트(Structured Output) 사용, JSON 스키마 강제
4) Decision
   - `canonical_key`로 `tm_clusters` 조회(HTTP → Supabase REST/RPC) 존재하면 cluster_id 세팅
   - 없으면 kNN 후보(옵션: `tm_clusters.centroid_embedding`) 유사도 임계값 체크 후 승인 대기(휴먼타스크) 또는 신규 생성
5) HTTP: Upsert
   - Supabase REST/RPC로 `tm_preprocessed`/`tm_clusters` 저장

프롬프트(요지)
```
당신은 발전설비 고장 관련 TM 제목을 표준화하는 전문가입니다.
입력 문장을 보고 다음 JSON 스키마에 맞춰 구조화하고, 집계용 대표표현(canonical_key)을 5~20자로 생성하세요.

- intent_type: "symptom" 또는 "request" 중 하나만 선택
- component: 핵심 부품/라인(예: "discharge line", "filter")
- symptom: 핵심 증상(예: "차압 상승", "누출")
- failure_mode: 추정 고장 모드(예: "필터 막힘")
- action_required: 조치 필요 여부(true/false)
- severity: "low" | "medium" | "high" 중 하나
- canonical_key: 중립적이며 중복 방지되는 요약 표현(예: "필터 교체 필요(차압 상승)")

JSON만 출력하세요. 여분 텍스트 금지.
```

출력 스키마(JSON Schema 예시)
```json
{
  "type": "object",
  "additionalProperties": false,
  "required": [
    "canonical_key",
    "intent_type",
    "component",
    "symptom",
    "failure_mode",
    "action_required",
    "severity"
  ],
  "properties": {
    "canonical_key": { "type": "string", "minLength": 5, "maxLength": 40 },
    "intent_type": { "type": "string", "enum": ["symptom", "request"] },
    "component": { "type": "string" },
    "symptom": { "type": "string" },
    "failure_mode": { "type": "string" },
    "action_required": { "type": "boolean" },
    "severity": { "type": "string", "enum": ["low", "medium", "high"] }
  }
}
```

보안/연동
- Dify → Supabase: Service Role 키는 서버 측 비밀로 보관, REST(RLS 고려) 대신 RPC(보안 래퍼) 권장
- Supabase → Dify: `pg_net` 또는 Edge Function에서 Dify API 호출, Dify 키는 Vault/환경변수 보관

---

### Dify 최종 워크플로우 구현 가이드(단계별)

1) 환경 변수/시크릿 준비
- Dify: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE`(서버 전용), `SUPABASE_ANON_KEY`(불필요), `WORKSPACE_ENV`(dev|prod)
- Supabase: `app.dify_api_key`(선택, DB→Dify 호출 시), RLS 정책/권한 확인

2) 입력 스키마(Flow Variables)
- `title_raw: string`
- `equipment_number: number | null`
- 선택: `equipment_name: string`, `system_name: string`

3) 노드 구성
- Function: Normalize
  - JS로 소문자화/공백·기호 정리/숫자·단위 표준화 → `title_clean`
- KB Retrieval(선택)
  - 운영 정책/용어집/예시가 담긴 KB에서 참고 문서 검색 → LLM에 컨텍스트로 전달
- LLM: Structure(JSON)
  - 출력: `canonical_key`, `intent_type`, `component`, `symptom`, `failure_mode`, `action_required`, `severity`
  - 실패 시 재시도(샘플 1~2회), 그래도 실패면 `status=failed` 분기
- HTTP: RPC dep_get_or_create_cluster
  - POST: `/rest/v1/rpc/dep_get_or_create_cluster` with `canonical_key`
  - 응답: `cluster_id`
- HTTP: RPC dep_upsert_tm_preprocessed
  - POST: `/rest/v1/rpc/dep_upsert_tm_preprocessed` with 전처리 결과 전체
  - 응답: `id`
- Decision(선택): 유사 클러스터 후보 조회
  - POST: `/rest/v1/rpc/dep_suggest_similar_clusters`
  - `similarity`가 낮으면 신규 유지, 높으면 휴먼 승인 노드로 분기

4) 에러 처리
- RPC 4xx: 입력 누락/제약 위반 → 실패 로그 + 재시도 제한
- RPC 5xx: 일시 장애 → 지수 백오프 재시도(예: 3회)
- LLM 파싱 실패: 스키마 검증 후 실패 분기 저장

5) 배포/롤백
- Flow 버저닝 유지, `prompt_version`, `model_version`을 RPC 파라미터로 함께 저장
- 문제시 이전 버전으로 즉시 롤백, 실패 건은 재처리 큐로 이동

6) 모니터링
- Dify: 노드별 실패율/지연 시간
- Supabase: RPC 호출 실패 로그, 테이블 증가량, 상위 클러스터 집중도

---

### 동의어 사전 없이 정확도를 높이는 Dify 로직

목표: 외부 사전 없이도 일관된 `canonical_key`를 생성하고, 단건 처리로도 누적 군집/집계를 안정화.

핵심 전략
- 엄격한 어휘·형식 통제: LLM에 “허용 어휘 집합”과 “템플릿”을 강제해 변동성을 최소화
- 규칙 우선, 모델 보조: Normalize에서 최대한 결정론 적용(단위/숫자/문장 패턴), LLM은 남는 분류만 수행
- canonical_key 결정 규칙을 프롬프트에 명문화: “의도-부품-증상-액션” 순서·구두점·형태소를 고정
- 실패·애매케이스는 명확히 fail-fast → 재시도/검수 큐로 분리

Normalize(Node: Function JS)
```javascript
// 입력: title_raw
// 출력: title_clean
const s = title_raw
  .toLowerCase()
  .replace(/\s+/g, ' ')
  .replace(/[\[\]{}()]/g, '')
  .replace(/mmhg|㎜hg/gi, 'mmhg')
  .trim();
return { title_clean: s };
```

LLM Structure(Node)
- 시스템 지시: “허용 어휘와 포맷을 벗어나면 실패로 간주하고 JSON 스키마를 충족하지 못하면 에러를 반환”
- 어휘 제한 예시
  - intent_type: {symptom, request}
  - severity: {low, medium, high}
  - canonical_key 규칙(예):
    - 구성: `[핵심명사] [행위/상태] (선택:증상)`
    - 예: `필터 교체 필요(차압 상승)`, `펌프 차압 미생성`
    - 금지: 동의어 자유 생성(예: 교체/교환 혼용 금지 → “교체”로 고정)

결정 규칙(IIFE)
```javascript
// 입력: component, symptom, intent_type
function buildCanonicalKey({ component, symptom, intent_type }) {
  const noun = normalizeNoun(component || symptom || '설비');
  const action = intent_type === 'request' ? '교체 필요' : (symptom ? '이상' : '점검 필요');
  const extra = symptom ? `(${normalizeSymptom(symptom)})` : '';
  return `${noun} ${action}${extra}`; // 완전 고정 템플릿
}
```

검증(Node: Function JS)
```javascript
// canonical_key 정규식 검증
if (!/^.{5,40}$/.test(canonical_key)) throw new Error('canonical_key_length');
if (/\s{2,}/.test(canonical_key)) throw new Error('canonical_key_spaces');
```

RPC 연동
- dep_get_or_create_cluster: canonical_key를 그대로 1차 키로 사용해 결정론적 매핑
- dep_upsert_tm_preprocessed: LLM 출력 + 규칙으로 만든 canonical_key를 저장

에러/재시도 정책
- LLM 스키마 불일치 → 1회 재시도(다른 템플릿), 실패 시 fail
- RPC 429/5xx → 지수 백오프(3회)
- 누락 필드 → 즉시 fail

품질 점검 체크
- 최근 500건에서 상위 canonical_key 50개 커버리지 ≥ 80% 목표
- 형태 다양성: 동일 의도/부품/증상 조합이 동일 canonical_key로 귀속되는지 샘플 확인

배포 팁
- 프롬프트에 “금지 동의어 목록”과 “허용 표현 목록”을 명시해 가변성 제거
- 릴리즈 전 동일 데이터셋에 대해 이전/새 프롬프트 A/B 비교(정확도·엔트로피)

---

### Supabase 연동 상세(REST/RPC/보안)

REST 엔드포인트(예)
```http
POST {SUPABASE_URL}/rest/v1/rpc/dep_get_or_create_cluster
apikey: {SUPABASE_SERVICE_ROLE}
Authorization: Bearer {SUPABASE_SERVICE_ROLE}
Content-Type: application/json

{
  "p_canonical_key": "필터 교체 필요(차압 상승)",
  "p_taxonomy_path": ["Pump", "Line", "Filter"]
}
```

```http
POST {SUPABASE_URL}/rest/v1/rpc/dep_upsert_tm_preprocessed
apikey: {SUPABASE_SERVICE_ROLE}
Authorization: Bearer {SUPABASE_SERVICE_ROLE}
Content-Type: application/json

{
  "p_tm_number": 123456,
  "p_equipment_number": 1010101,
  "p_title_raw": "discharge line 필터 교체 요망",
  "p_title_clean": "discharge line 필터 교체 요망",
  "p_canonical_key": "필터 교체 필요(차압 상승)",
  "p_cluster_id": "<uuid-from-previous-step>",
  "p_intent_type": "request",
  "p_component": "discharge line",
  "p_symptom": "차압 상승",
  "p_failure_mode": "필터 막힘",
  "p_action_required": true,
  "p_severity": "medium",
  "p_model_version": "gpt-4o-2024-08",
  "p_prompt_version": "v1.0"
}
```

권한/RLS 권장
- RPC 함수는 `security definer`로 작성했고, 정책상 Dify는 Service Role 키로만 호출
- `dep_tm_preprocessed`, `dep_tm_clusters`는 RLS를 켜되 RPC를 통해서만 쓰기 허용
- 읽기용은 집계 API에서 최소 컬럼만 노출

환경변수 관리
- Dify: 프로젝트/환경별로 Supabase URL/키 분리
- Supabase: Vault/Config에 Dify 키가 필요할 경우 `app.dify_api_key`로 저장

테스트 시나리오(샘플)
1) TM 1건 입력 → LLM 구조화 성공 → `dep_get_or_create_cluster`로 신규 생성 → `dep_upsert_tm_preprocessed` 저장
2) 유사 TM 재입력 → 동일 `canonical_key` → 기존 클러스터 재사용
3) 약간 다른 표현 입력 → KB 검색으로 동일 canonical 제안 → 동일 클러스터 귀속
4) 완전 다른 표현이나 새로운 이슈 → 새 클러스터 생성

---
### 단건 처리에서도 군집이 가능한 이유 + RPC 설계

- 군집의 현재 상태는 DB(`dep_tm_clusters`)가 "단일 소스"로 보유합니다. Dify는 TM 한 건을 처리할 때마다 DB를 조회하여 이미 존재하는 클러스터를 재사용하거나, 없으면 새 클러스터를 생성합니다. 즉, "상태"는 Dify가 아니라 Supabase에 있습니다.
- 1차 결정은 텍스트 라벨 `canonical_key`로 수행합니다(결정론). 필요시 유사 후보 제안은 `pg_trgm`/임베딩을 보조로 사용하되, 최종 저장은 `cluster_id`로 확정합니다.
- 이를 위해 다음과 같은 RPC(SECURITY DEFINER 함수)를 제공합니다.

예시: 클러스터 조회/생성
```sql
create or replace function public.dep_get_or_create_cluster(
  in p_canonical_key text,
  in p_taxonomy_path text[] default null
)
returns uuid
language plpgsql
security definer
as $$
declare v_cluster_id uuid;
begin
  select cluster_id into v_cluster_id
  from public.dep_tm_clusters
  where canonical_key = p_canonical_key;

  if v_cluster_id is null then
    insert into public.dep_tm_clusters (canonical_key, taxonomy_path)
    values (p_canonical_key, p_taxonomy_path)
    returning cluster_id into v_cluster_id;
  end if;

  return v_cluster_id;
end;$$;
```

예시: 전처리 결과 upsert(단건)
```sql
create or replace function public.dep_upsert_tm_preprocessed(
  p_tm_number bigint,
  p_equipment_number bigint,
  p_title_raw text,
  p_title_clean text,
  p_canonical_key text,
  p_cluster_id uuid,
  p_intent_type text,
  p_component text,
  p_symptom text,
  p_failure_mode text,
  p_action_required boolean,
  p_severity text,
  p_model_version text,
  p_prompt_version text
)
returns uuid
language sql
security definer
as $$
  insert into public.dep_tm_preprocessed (
    tm_number, equipment_number, title_raw, title_clean,
    canonical_key, cluster_id, intent_type, component, symptom,
    failure_mode, action_required, severity, model_version, prompt_version
  )
  values (
    p_tm_number, p_equipment_number, p_title_raw, p_title_clean,
    p_canonical_key, p_cluster_id, p_intent_type, p_component, p_symptom,
    p_failure_mode, p_action_required, p_severity, p_model_version, p_prompt_version
  )
  returning id;
$$;
```

예시: 유사 클러스터 후보(텍스트 유사, 선택)
```sql
-- pg_trgm 필요
create or replace function public.dep_suggest_similar_clusters(
  p_canonical_key text,
  p_limit int default 5
)
returns table(cluster_id uuid, canonical_key text, similarity real)
language sql
stable
as $$
  select c.cluster_id, c.canonical_key, similarity(c.canonical_key, p_canonical_key) as similarity
  from public.dep_tm_clusters c
  where c.canonical_key % p_canonical_key
  order by similarity desc
  limit p_limit;
$$;
```

Dify 단건 처리 흐름
- 1) 정규화/구조화로 `canonical_key` 산출
- 2) RPC `dep_get_or_create_cluster(canonical_key)` 호출 → `cluster_id` 획득
- 3) RPC `dep_upsert_tm_preprocessed(...)` 호출로 저장
- 4) 운영자가 병합/분할 시, 차기 건부터 즉시 반영(상태는 DB이므로 일관)

---

### Miso 연동 모드(서버사이드 처리)

- 위치: `miso_api_guide_workflow.md` 참고 (루트에 존재)
- 호출 주체: Supabase 서버 함수 `public.dep_process_tm_row(tm_number)`
- 네트워크: DB → Miso `/workflows/run` (blocking 모드)
- 보안: DB GUC 시크릿 사용
  - `app.miso_endpoint` 예) `https://<your-endpoint>/workflows/run`
  - `app.miso_api_key` 예) `sk-...`

흐름
1) `dep_process_tm_row(tm_number)` 호출
2) DB가 Miso에 요청 바디 전송
```json
{
  "inputs": {"title_raw": "...", "equipment_number": 1010101},
  "mode": "blocking",
  "user": "tm-<tm_number>"
}
```
3) 응답 파싱: `outputs.canonical_key` 등 추출
4) `dep_get_or_create_cluster`로 `cluster_id` 획득
5) `dep_tm_preprocessed` insert

설정 방법
- SQL에서 GUC 등록(세션이 아닌 영구 환경은 프로젝트 설정에서 관리)
```sql
select set_config('app.miso_endpoint','https://<your-endpoint>/workflows/run', true);
select set_config('app.miso_api_key','<your-api-key>', true);
```

테스트
```sql
select public.dep_process_tm_row(123456);
select public.dep_process_tm_missing(50);
```

오류 처리
- HTTP status 2xx가 아니면 예외
- `outputs.canonical_key` 누락/부적절 시 예외
- 예외는 호출측에서 트랜잭션/재시도 정책으로 보완

---

### 스케줄링·실행 전략

옵션 A) 실시간 트리거(+pg_net)
```sql
create or replace function public.tm_enqueue()
returns trigger as $$
begin
  perform net.http_post(
    url => 'https://dify.example.com/v1/flows/tm-preprocess',
    headers => jsonb_build_object('Authorization','Bearer '|| current_setting('app.dify_api_key', true)),
    body => jsonb_build_object('title_raw', new."TM제목", 'equipment_number', new.equipment_number)
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger trg_tm_enqueue
after insert on public.dep_trouble_memo
for each row execute function public.tm_enqueue();
```

옵션 B) 배치(pg_cron)
```sql
select cron.schedule(
  'tm_pre_batch',
  '*/5 * * * *',
  $$
  -- 미처리 건 N개를 Edge Function으로 전송(HTTP)
  -- 또는 내부 RPC로 큐 처리
  $$
);
```

권장: 초기에는 배치(N=100~500/5분)를 사용하여 비용·품질 안정화 후 실시간 전환

---

### 집계/검색 쿼리

다발성 TM TOP-N
```sql
select c.canonical_key, count(*) as cnt
from public.dep_tm_preprocessed p
join public.dep_tm_clusters c on c.cluster_id = p.cluster_id
where p.created_at >= now() - interval '90 days'
group by c.canonical_key
order by cnt desc
limit 50;
```

설비별 빈도
```sql
select p.equipment_number, c.canonical_key, count(*) as cnt
from public.dep_tm_preprocessed p
join public.dep_tm_clusters c on c.cluster_id = p.cluster_id
group by p.equipment_number, c.canonical_key
order by cnt desc;
```

의도/심각도 분포
```sql
select intent_type, severity, count(*) as cnt
from public.dep_tm_preprocessed
group by intent_type, severity
order by cnt desc;
```

트렌드(최근 30일 vs 이전 30일)
```sql
with cur as (
  select cluster_id, count(*) cnt
  from public.dep_tm_preprocessed
  where created_at >= now() - interval '30 days'
  group by cluster_id
), prev as (
  select cluster_id, count(*) cnt
  from public.dep_tm_preprocessed
  where created_at >= now() - interval '60 days'
    and created_at <  now() - interval '30 days'
  group by cluster_id
)
select c.canonical_key,
       coalesce(cur.cnt,0) as cnt_30d,
       coalesce(prev.cnt,0) as cnt_prev_30d,
       case when coalesce(prev.cnt,0)=0 then null
            else round((cur.cnt::numeric - prev.cnt::numeric)/prev.cnt*100,1) end as growth_pct
from public.dep_tm_clusters c
left join cur  on cur.cluster_id  = c.cluster_id
left join prev on prev.cluster_id = c.cluster_id
order by cnt_30d desc nulls last
limit 50;
```

유사 이슈 검색(옵션: 임베딩 사용)
```sql
-- 기준 문장의 임베딩($1)을 전달
select tm_number, canonical_key, 1 - (embedding <=> $1) as similarity
from public.dep_tm_preprocessed
where status = 'processed'
order by embedding <=> $1
limit 20;
```

---

### 단계별 실행 체크리스트

1) 확장 설치 확인
- [ ] `vector`, `pg_trgm`, `unaccent`, `pgcrypto` 설치

2) 테이블·인덱스 생성
- [ ] `tm_clusters`, `tm_preprocessed` DDL 실행
- [ ] GIN/HNSW 인덱스 생성

3) Dify Flow 생성
- [ ] 입력/출력 스키마 정의(Structured Output)
- [ ] Normalize → Structure → Decision → Upsert 노드 구성
- [ ] Supabase API 키/URL 시크릿 설정

4) 스케줄링 구성
- [ ] 초기: 배치(pg_cron)로 5분마다 100~500건 처리
- [ ] 안정화 후: 실시간 트리거(+pg_net) 전환 고려

5) 백필(기존 데이터 처리)
- [ ] 과거 N만 건부터 처리 시작(비용 상한)
- [ ] 결과 샘플 검증 후 전체 확장

6) 대시보드/집계
- [ ] TOP-N/설비별/의도·심각도/트렌드 쿼리 연결

7) 운영
- [ ] 피드백 라벨 편집 → 재매핑 배치
- [ ] 클러스터 잠금/병합/분할 가이드 준수
- [ ] 모델/프롬프트 버전 변경 시 리프로세싱 정책 적용

---

### 운영 가이드(런북)

품질 보정
- `canonical_key`는 집계 키이므로, 중복/오탑이 보이면 즉시 정정
- 대량 혼선 시: 클러스터 잠금(`locked`) 후 병합/분할 배치 실행

병합 절차(예)
1) 유지할 클러스터 A를 `locked=true`로 설정
2) 병합할 클러스터 B의 행을 A로 재매핑(`update public.dep_tm_preprocessed set cluster_id=A where cluster_id=B`)
3) B 삭제 또는 비활성화

분할 절차(예)
1) 신규 클러스터 C 생성(`dep_tm_clusters` insert)
2) 분할 대상 행을 C로 이동
3) 필요 시 원본 클러스터 라벨 재정의

성능/비용
- 배치 크기, 동시 처리 워커 수, 일일 한도 설정
- 인덱스 점검: GIN/HNSW 빌드 비용 대비 쿼리 체감 이점 확인

모니터링 지표
- 처리율(건/시), 실패율(%), 평균 지연, 라벨 수정율, 상위 20개 클러스터 집중도

보안
- Dify/Supabase 키는 서버 사이드 시크릿/Vault에 저장, 최소권한 원칙
- REST 대신 RPC 래퍼 사용으로 RLS와 권한 통제 일원화 권장

---

### 롤백 가이드

스키마 롤백
```sql
drop index if exists tm_pre_embed_hnsw;
drop index if exists tm_pre_title_trgm;
drop index if exists tm_pre_canonical_trgm;
drop index if exists tm_pre_cluster_idx;
drop table if exists public.dep_tm_preprocessed;

drop index if exists tm_cluster_embed_hnsw;
drop index if exists tm_cluster_canonical_trgm;
drop table if exists public.dep_tm_clusters;
```

실행 롤백
- pg_cron 잡 비활성화: `select cron.unschedule('tm_pre_batch');`
- 트리거 비활성화: `drop trigger if exists trg_tm_enqueue on public.dep_trouble_memo;`
- Dify 연동 키 회수/비활성화

---

### 부록: 초기 마이그레이션 순서 제안
1) 확장 설치 확인 및 활성화
2) `dep_tm_clusters`, `dep_tm_preprocessed` 생성 + 인덱스
3) Dify Flow 생성(개발 환경) → 샘플 1,000건 시범 처리
4) 현업 검수 및 사전/라벨 조정
5) 배치 처리 본개(5분/100~500건) 시작
6) 안정화 후 실시간 트리거 전환 고려

---

문의/검토 시 확인 포인트
- canonical_key 규칙과 명명 일관성
- 병합/분할 시 운영 절차 준수 여부
- 리포트에 필요한 집계 뷰/머티리얼라이즈드 뷰 필요성


