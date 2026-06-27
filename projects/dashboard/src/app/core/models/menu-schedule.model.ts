export type ScheduleEntityType = 'category' | 'item';

export interface MenuSchedule {
  id: string;
  entityType: ScheduleEntityType;
  entityId: string;
  entityNameEn: string | null;
  entityNameAr: string | null;
  daysOfWeek: number[];
  startTime: string;
  endTime: string;
  isActive: boolean;
}

export interface CreateScheduleRequest {
  entityType: ScheduleEntityType;
  entityId: string;
  daysOfWeek: number[];
  startTime: string;
  endTime: string;
  isActive: boolean;
}

export interface UpdateScheduleRequest {
  daysOfWeek: number[];
  startTime: string;
  endTime: string;
  isActive: boolean;
}

export interface ScheduleableEntity {
  id: string;
  type: ScheduleEntityType;
  nameEn: string;
  nameAr: string;
}
