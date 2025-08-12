-- 创建 drones 表：用于记录无人机基础信息及状态
CREATE TABLE IF NOT EXISTS drones (
                                      drone_id UUID PRIMARY KEY,                                -- 无人机唯一标识
                                      name VARCHAR(128) NOT NULL,                               -- 无人机名称
    description TEXT,                                         -- 说明
    model VARCHAR(128),                                       -- 型号
    serial_number VARCHAR(128) UNIQUE,                        -- 序列号
    manufacturer VARCHAR(128),                                -- 制造商
    firmware_version VARCHAR(64),                             -- 固件版本
    current_status VARCHAR(32) NOT NULL DEFAULT 'OFFLINE',    -- 当前状态，如 ONLINE、OFFLINE 等
    battery_level INTEGER,                                    -- 电池电量（百分比）
    latitude DOUBLE PRECISION,                                -- 当前纬度
    longitude DOUBLE PRECISION,                               -- 当前经度
    altitude DOUBLE PRECISION,                                -- 当前高度
    last_active TIMESTAMP WITH TIME ZONE,                     -- 最后在线时间
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(), -- 创建时间
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()  -- 更新时间
    );

-- 添加状态字段索引
CREATE INDEX IF NOT EXISTS idx_drones_status ON drones(current_status);

-- 名称索引，用于搜索
CREATE INDEX IF NOT EXISTS idx_drones_name ON drones(name);

-- 最后活动时间索引，用于离线判断等
CREATE INDEX IF NOT EXISTS idx_drones_last_active ON drones(last_active);
