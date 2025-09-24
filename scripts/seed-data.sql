-- GOMMS 초기 데이터 삽입 스크립트

-- 설비 데이터 삽입
INSERT INTO equipment (name, type, department, location, installation_date) VALUES
('펌프-001', '펌프', '생산1팀', 'A동 1층', '2020-01-15'),
('컨베이어-002', '컨베이어', '생산2팀', 'B동 2층', '2019-05-20'),
('보일러-003', '보일러', '설비팀', 'C동 지하1층', '2018-03-10'),
('압축기-004', '압축기', '생산1팀', 'A동 3층', '2021-07-08'),
('모터-005', '모터', '생산2팀', 'B동 1층', '2020-11-25');

-- 고장/정비 이력 데이터 삽입
INSERT INTO maintenance_records (equipment_id, type, title, description, severity, status, reported_by, reported_at) VALUES
(1, 'failure', '펌프 이상 진동 발생', '운전 중 비정상적인 진동이 감지됨', 'high', 'completed', '김철수', '2025-08-20 09:30:00'),
(2, 'maintenance', '컨베이어 벨트 교체', '정기 점검 중 벨트 마모 발견', 'medium', 'in_progress', '이영희', '2025-08-21 14:15:00'),
(3, 'failure', '보일러 압력 이상', '설정 압력보다 높은 압력 측정', 'critical', 'open', '박민수', '2025-08-22 08:45:00');

-- 운전 데이터 삽입 (최근 24시간)
INSERT INTO operation_data (equipment_id, data_type, value, unit, threshold_min, threshold_max, is_abnormal, recorded_at) VALUES
-- 펌프-001 온도 데이터
(1, 'temperature', 45.2, '°C', 20, 60, false, '2025-08-22 08:00:00'),
(1, 'temperature', 47.8, '°C', 20, 60, false, '2025-08-22 09:00:00'),
(1, 'temperature', 52.1, '°C', 20, 60, false, '2025-08-22 10:00:00'),
(1, 'temperature', 65.3, '°C', 20, 60, true, '2025-08-22 11:00:00'),
-- 펌프-001 압력 데이터
(1, 'pressure', 2.1, 'bar', 1.5, 3.0, false, '2025-08-22 08:00:00'),
(1, 'pressure', 2.3, 'bar', 1.5, 3.0, false, '2025-08-22 09:00:00'),
(1, 'pressure', 2.8, 'bar', 1.5, 3.0, false, '2025-08-22 10:00:00'),
(1, 'pressure', 3.2, 'bar', 1.5, 3.0, true, '2025-08-22 11:00:00');

-- 계획예방정비 데이터 삽입
INSERT INTO preventive_maintenance (equipment_id, year, unit_name, maintenance_content, planned_date, status, created_by) VALUES
(1, 2025, '펌프-001', '임펠러 점검 및 베어링 교체', '2025-09-15', 'planned', '정비팀'),
(2, 2025, '컨베이어-002', '벨트 장력 조정 및 롤러 점검', '2025-09-20', 'planned', '정비팀'),
(3, 2025, '보일러-003', '연소실 청소 및 안전밸브 점검', '2025-10-01', 'planned', '정비팀');
