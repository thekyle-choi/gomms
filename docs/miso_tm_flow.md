## Miso TM Preprocessing Workflow Spec (Taxonomy-driven)

### 목적
- 단일 LLM 블록(Structured Output)로 분류 수행하되, 분류 기준 사전(Taxonomy)에 기반해 결정론적으로 매핑
- 사전에 없는 항목은 결과를 보수적으로 산출하고(신뢰도 낮춤), 서버가 사전을 자동 보강

### 엔드포인트
- POST `{MISO_ENDPOINT}/workflows/run` (blocking)
- Headers: `Authorization: Bearer {MISO_API_KEY}`, `Content-Type: application/json`

### 입력(Inputs, all string)
- Edge가 다음을 문자열로 전달합니다.
```json
{
  "title_raw": "CV-14B Tail #1 중앙 Carrying Idler 이음발생",
  "memo_equipment_name": "AIR FLOATING BELT CONVEYOR CV-14B",
  "unit_memo": "호기공통",
  "issue_type": "TM",
  "tm_status": "오더설계중",
  "unit_master": "호기공통",
  "system_name": "부두하역 컨베이어(Wharf Conveyor (= Dock Conveyor))",
  "type_code_name": "Belt Conveyer",
  "extracted_component_hint": "conveyor",
  "extracted_symptom_hint": "이음(진동/소음)",
  "language_hint": "ko",
  "taxonomy": "{...JSON 문자열...}"
}
```
- `taxonomy`는 서버 RPC `dep_get_taxonomy_bundle()`의 반환을 JSON 문자열로 포함합니다.
  - 키: `component, subcomponent, symptom, failure_mode, location, canonical_key`
  - 각 항목: `{ canonical, synonyms[], patterns[] }`

### 출력(Outputs, structured, strings)
```json
{
  "result": [
    {
      "canonical_key": "컨베이어 이상(소음 증가)",
      "component": "conveyor",
      "subcomponent": "pulley",
      "location_hint": "진행좌측",
      "symptom": "소음 증가",
      "failure_mode": "구동 이상",
      "failure_mode_confidence": "0.55",
      "signal_types": "소음",
      "evidence_terms": "이음|온도 상승",
      "action_required": "true",
      "severity": "medium",
      "recommended_action": "inspect",
      "reasoning_short": "이음/온도상승 단서로 구동 이상 가능성",
      "canonical_signature": "conveyor|소음 증가|pulley",
      "canonical_signature_hash": "<sha256>",
      "cluster_level": "1",
      "is_undetermined": "false"
    }
  ]
}
```

### LLM 블록 설계(1-Block, Structured Output)
- 입력: 위 Inputs 그대로(모두 문자열). 특히 `taxonomy`는 JSON 문자열로 제공됨.
- 처리 규칙(요지):
  1) taxonomy를 파싱해 각 kind별 `canonical/synonyms/patterns`로 일치 여부를 확인.
  2) 일치 시 반드시 `canonical` 값으로 매핑(component, subcomponent, symptom, failure_mode, location/canonical_key 등).
  3) 불일치 시 규칙 기반으로 값을 제안하되, `failure_mode_confidence`를 낮게 설정(≤ "0.30"), `reasoning_short`에 근거 부족 기재, `is_undetermined`는 서버가 판단.
  4) canonical_key는 분류 규칙에 따라 생성(요청성→점검/교체, 비요청성→이상/미생성), 길이/형식 준수.
  5) 결과는 `result: [ { ... } ]` 배열로만 반환(문자열 전용).

### 워크플로우(블록 구성)
- Block 1: LLM(JSON Structured Output)
  - system: taxonomy 기반 매핑 규칙 + 증상/컴포넌트/고장모드 표준화 규칙 + 출력 스키마 강제
  - user: Inputs(JSON 문자열들)
- (옵션) Block 0: 간단 Normalize(JS) — 필요시 소문자화/공백 정리만 수행

### 운영 포인트
- Edge는 실행 전 taxonomy를 RPC로 로드하여 inputs에 포함
- Edge는 결과를 받아 `canonical_signature/hash`를 보강해 응답, 사전에 없는 canonical은 RPC로 자동 upsert
- DB 저장을 사용하는 경우, 결과 필드를 그대로 `dep_tm_preprocessed`에 저장 + signature/hash 컬럼 채움

### 테스트 팁
- taxonomy에 `component=conveyor`가 존재하는 경우, LLM은 component를 반드시 "conveyor"로 반환해야 함(동의어/패턴 일치 시)
- 존재하지 않으면 confidence 낮게, 서버가 사전 보강 후 재시도 시 안정적으로 canonical로 귀결됨
