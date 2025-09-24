-- GOMMS 데이터베이스 테이블 생성 스크립트

-- 설비 테이블
CREATE TABLE IF NOT EXISTS equipment (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL,
    department VARCHAR(50) NOT NULL,
    location VARCHAR(100),
    installation_date DATE,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 고장/정비 이력 테이블
CREATE TABLE IF NOT EXISTS maintenance_records (
    id SERIAL PRIMARY KEY,
    equipment_id INTEGER REFERENCES equipment(id),
    type VARCHAR(20) NOT NULL, -- 'failure' or 'maintenance'
    title VARCHAR(200) NOT NULL,
    description TEXT,
    severity VARCHAR(20) DEFAULT 'medium', -- 'low', 'medium', 'high', 'critical'
    status VARCHAR(20) DEFAULT 'open', -- 'open', 'in_progress', 'completed', 'closed'
    reported_by VARCHAR(100),
    assigned_to VARCHAR(100),
    reported_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 운전 데이터 테이블
CREATE TABLE IF NOT EXISTS operation_data (
    id SERIAL PRIMARY KEY,
    equipment_id INTEGER REFERENCES equipment(id),
    data_type VARCHAR(50) NOT NULL, -- 'temperature', 'pressure', 'vibration', 'differential_pressure'
    value DECIMAL(10,2) NOT NULL,
    unit VARCHAR(20) NOT NULL,
    threshold_min DECIMAL(10,2),
    threshold_max DECIMAL(10,2),
    is_abnormal BOOLEAN DEFAULT FALSE,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 계획예방정비 테이블
CREATE TABLE IF NOT EXISTS preventive_maintenance (
    id SERIAL PRIMARY KEY,
    equipment_id INTEGER REFERENCES equipment(id),
    year INTEGER NOT NULL,
    unit_name VARCHAR(100) NOT NULL,
    maintenance_content TEXT NOT NULL,
    planned_date DATE,
    completed_date DATE,
    status VARCHAR(20) DEFAULT 'planned', -- 'planned', 'in_progress', 'completed', 'cancelled'
    created_by VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 첨부파일 테이블
CREATE TABLE IF NOT EXISTS attachments (
    id SERIAL PRIMARY KEY,
    record_type VARCHAR(50) NOT NULL, -- 'maintenance', 'preventive_maintenance'
    record_id INTEGER NOT NULL,
    filename VARCHAR(255) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    file_size INTEGER NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    uploaded_by VARCHAR(100),
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 인덱스 생성
CREATE INDEX IF NOT EXISTS idx_equipment_department ON equipment(department);
CREATE INDEX IF NOT EXISTS idx_equipment_status ON equipment(status);
CREATE INDEX IF NOT EXISTS idx_maintenance_equipment_id ON maintenance_records(equipment_id);
CREATE INDEX IF NOT EXISTS idx_maintenance_status ON maintenance_records(status);
CREATE INDEX IF NOT EXISTS idx_maintenance_type ON maintenance_records(type);
CREATE INDEX IF NOT EXISTS idx_operation_data_equipment_id ON operation_data(equipment_id);
CREATE INDEX IF NOT EXISTS idx_operation_data_type ON operation_data(data_type);
CREATE INDEX IF NOT EXISTS idx_operation_data_recorded_at ON operation_data(recorded_at);
CREATE INDEX IF NOT EXISTS idx_preventive_maintenance_equipment_id ON preventive_maintenance(equipment_id);
CREATE INDEX IF NOT EXISTS idx_preventive_maintenance_year ON preventive_maintenance(year);
CREATE INDEX IF NOT EXISTS idx_attachments_record ON attachments(record_type, record_id);
