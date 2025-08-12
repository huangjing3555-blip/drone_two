import { requestClient as defHttp } from '../request';

/**
 * 无人机状态枚举定义
 */
export enum DroneStatusEnum {
  FLYING = 'FLYING',
  IDLE = 'IDLE',
  LOW_BATTERY = 'LOW_BATTERY',
  TRAJECTORY_ERROR = 'TRAJECTORY_ERROR',
  OFFLINE = 'OFFLINE',
  GEOFENCE_VIOLATION = 'GEOFENCE_VIOLATION'
}

enum Api {
  AllDrones = '/v1/monitor/drones',
  DronesByStatus = '/v1/monitor/drones/status',
  DroneDetail = '/v1/monitor/drones',
  LatestTelemetry = '/v1/monitor/drones/{id}/telemetry/latest',
  TelemetryHistory = '/v1/monitor/drones/{id}/telemetry/history',
  DronesForMap = '/v1/monitor/drones/map',
}

/**
 * 单架无人机的状态接口
 */
export interface DroneStatus {
  droneId: string;
  serialNumber: string;
  model: string;
  status: DroneStatusEnum;
  lastHeartbeat: string;
  latitude: number | null;
  longitude: number | null;
  altitude: number | null;
  batteryLevel: number | null;
  connected: boolean;
}

/**
 * 无人机遥测数据接口
 */
export interface DroneTelemetry {
  droneId: string;
  timestamp: string;
  batteryLevel: number | null;
  batteryVoltage: number | null;
  latitude: number | null;
  longitude: number | null;
  altitude: number | null;
  speed: number | null;
  heading: number | null;
  satellites: number | null;
  signalStrength: number | null;
  flightMode: string | null;
  temperature: number | null;
}

/**
 * 获取全部无人机状态
 */
export const getAllDrones = () => {
  return defHttp.get<DroneStatus[]>(Api.AllDrones);
};

/**
 * 根据状态筛选无人机
 */
export const getDronesByStatus = (status: DroneStatusEnum | string) => {
  return defHttp.get<DroneStatus[]>(`${Api.DronesByStatus}/${status}`);
};

/**
 * 获取指定无人机状态
 */
export const getDroneStatus = (droneId: string) => {
  return defHttp.get<DroneStatus>(`${Api.DroneDetail}/${droneId}`);
};

/**
 * 获取指定无人机的最新遥测数据
 */
export const getLatestTelemetry = (droneId: string) => {
  return defHttp.get<DroneTelemetry>(
    Api.LatestTelemetry.replace('{id}', droneId)
  );
};

/**
 * 获取历史遥测数据
 */
export const getTelemetryHistory = (
  droneId: string,
  start: string,
  end: string,
  limit: number = 100
) => {
  return defHttp.get<DroneTelemetry[]>(
    Api.TelemetryHistory.replace('{id}', droneId),
    { params: { start, end, limit } }
  );
};

/**
 * 获取地图所需的在线无人机
 */
export const getDronesForMap = () => {
  return defHttp.get<DroneStatus[]>(Api.DronesForMap);
};
