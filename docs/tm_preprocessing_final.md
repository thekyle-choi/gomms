## TM 전처리·군집·집계 최종 설계서 (Edge + Miso)

### 개요
- 목표: 자연어 `TM제목`을 표준 라벨/클러스터로 정규화하여 SQL 집계 가능하게 함
- 처리: Supabase Edge Function → Miso Workflow 호출 → 결과 검증/저장
- 저장: `dep_tm_preprocessed`(행), `dep_tm_clusters`(클러스터)

참고 문서
- 상세 설계: `docs/tm_preprocessing_design.md`
- Miso 워크플로우: `docs/miso_tm_flow.md`
- Miso API 가이드: `miso_api_guide_workflow.md`

---

### 스키마 요약
- `public.dep_tm_clusters(cluster_id uuid pk, canonical_key unique, locked boolean, taxonomy_path text[] ...)`
- `public.dep_tm_preprocessed(id uuid pk, tm_number bigint fk, equipment_number bigint fk, title_raw, title_clean, canonical_key, cluster_id fk, intent_type, component, symptom, failure_mode, action_required, severity, created_at/updated_at ...)`
- RPC: `dep_get_or_create_cluster`, `dep_upsert_tm_preprocessed`, `dep_suggest_similar_clusters`

집계 예시
```sql
select c.canonical_key, count(*)
from public.dep_tm_preprocessed p
join public.dep_tm_clusters c on c.cluster_id = p.cluster_id
group by c.canonical_key
order by count(*) desc
limit 50;
```

---

### Edge Function 아키텍처
- 엔드포인트: POST `/tm-preprocess`
- 입력: 문자열만 허용하는 Miso 제약에 맞춰 Edge가 모든 inputs를 문자열로 변환 후 전달
- 처리 순서
  1) DB 조회(메모/마스터) 및 파생 힌트 생성
  2) Miso `/workflows/run` 호출(blocking) – inputs/outputs 모두 string
  3) 서버에서 출력 파싱(예: `action_required` "true" → boolean)
  4) `dep_get_or_create_cluster` → `dep_tm_preprocessed` 저장
  5) 응답으로 저장 `id/cluster_id/canonical_key` 반환
- 환경변수
  - `MISO_ENDPOINT`, `MISO_API_KEY`
  - `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`

에러/재시도
- 5xx/네트워크 → 지수 백오프 3회
- 스키마 불일치/유효성 실패 → 400로 반환, 로그 기록

---

### Miso 입력/출력 (string-only)
- 입력: `docs/miso_tm_flow.md`의 Inputs 섹션 참조(모든 필드 문자열)
- 출력: 같은 문서의 Outputs 섹션 참조(모든 필드 문자열, 서버에서 파싱)

---

### 프롬프트 요지/샷
- `docs/miso_tm_flow.md` 참조(문자열 기반 가정)

---

### 배치/실시간 운용
- 배치: cron에서 Edge 호출(최근 미처리 N건)
- 실시간: 앱 이벤트/웹훅으로 Edge 호출
- 상태/모니터링: Edge logs + DB 테이블 증가량 + 상위 클러스터 집중도

---

### 보안/RLS
- Edge에서 Service Role 사용, 클라이언트는 익명키로 읽기만(집계용 뷰)
- RPC는 security definer, RLS 켜진 상태에서 허용된 경로만 쓰기
- 비밀은 Edge 환경변수로만 보관

---

### 체크리스트
- [ ] 환경변수 4종 세팅(MISO/Supabase)
- [ ] Edge Function 배포
- [ ] RPC 및 테이블 생성 확인
- [ ] 샘플 1000건 처리 후 품질 검수
- [ ] 대시보드 집계 쿼리 연결
