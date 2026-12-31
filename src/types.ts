export type SeverityLevel = 'critical' | 'warning' | 'info';
export type SystemType = 'split' | 'multi_split' | 'hvac';

export type FaultCategory =
  | 'sensors'
  | 'electrical'
  | 'refrigerant'
  | 'compressor'
  | 'fan'
  | 'drain'
  | 'pcb'
  | 'communication';

export type AcComponentId =
  | 'indoor_pcb'
  | 'room_sensor'
  | 'evap_sensor'
  | 'indoor_fan'
  | 'drain_system'
  | 'comm_cable'
  | 'refrigerant_pipes'
  | 'outdoor_pcb'
  | 'compressor'
  | 'outdoor_fan'
  | 'cond_sensor'
  | 'four_way_valve';

export interface Brand {
  id: string;
  nameAr: string;
  nameEn: string;
  origin: string;
  commonTypes: string[];
  codeFormatHint: string;
  series?: string[];
  logoUrl?: string;
  seriesLogos?: Record<string, string>;
  models?: string[];
  seriesModels?: Record<string, string[]>;
  systemType?: SystemType;
  isCustom?: boolean;
  isOverride?: boolean;
  isDeleted?: boolean;
}

export interface MeasurementCheck {
  label: string;
  expectedValue: string;
  tool: string;
}

export interface ErrorCode {
  id: string;
  code: string;
  brandId: string;
  series?: string;
  model?: string;
  category: FaultCategory;
  severity: SeverityLevel;
  componentId: AcComponentId;
  unitTypes: string[];
  title: string;
  summary: string;
  causes: string[];
  checkSteps: string[];
  measurements: MeasurementCheck[];
  safetyNote: string;
  commonPart: string;
  ledBlink?: string;
  systemType?: SystemType;
  isCustom?: boolean;
  isOverride?: boolean;
  isDeleted?: boolean;
}

export interface ServiceLogEntry {
  id: string;
  ownerId: string;
  ownerUsername: string;
  date: string;
  siteName: string;
  brandId: string;
  model: string;
  code: string;
  diagnosis: string;
  actionTaken: string;
  status: 'resolved' | 'follow_up' | 'waiting_parts';
  technicianNote: string;
}

export type UserRole = 'admin' | 'technician';
export type UserStatus = 'pending' | 'active' | 'suspended';

export interface UserProfile {
  uid: string;
  username: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  adminNote?: string;
  reviewedBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PublicSettings {
  allowRegistration: boolean;
  maintenanceMode: boolean;
  announcement: string;
  appName?: string;
  tagline?: string;
  websiteUrl?: string;
  logoUrl?: string;
  heroImageUrl?: string;
  pressureUnit?: 'bar' | 'psi';
  tempUnit?: 'C' | 'F';
  sectionDescSplit?: string;
  sectionDescMultiSplit?: string;
  sectionDescHvac?: string;
  updatedBy?: string;
  updatedAt?: unknown;
}

export type ChatTopic = 'general' | 'faults' | 'ideas' | 'tips';
export type ChatAttachmentKind = 'image' | 'video' | 'file';
export type ChatAttachmentSource = 'storage' | 'firestore' | 'link';

export interface ChatMessageAttachment {
  kind: ChatAttachmentKind;
  name: string;
  mime?: string;
  size?: number;
  source: ChatAttachmentSource;
  url?: string;
  attachmentId?: string;
  storagePath?: string;
}

export interface ChatMessage {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  topic: ChatTopic;
  text: string;
  brandTag?: string;
  codeTag?: string;
  replyToId?: string;
  replyToAuthor?: string;
  replyToSnippet?: string;
  attachmentKind?: ChatAttachmentKind;
  attachmentName?: string;
  attachmentMime?: string;
  attachmentSize?: number;
  attachmentSource?: ChatAttachmentSource;
  attachmentUrl?: string;
  attachmentId?: string;
  attachmentStoragePath?: string;
  clientCreatedAt: number;
  createdAt?: unknown;
  hasPendingWrites?: boolean;
}

export type NtcSensorType = 'room' | 'evap' | 'cond' | 'discharge' | 'other';

export interface NtcSpec {
  id: string;
  brandId: string;
  model: string;
  sensorType: NtcSensorType;
  r25: number;
  beta: number;
  note?: string;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type AppView = 'codes' | 'diagram' | 'wizard' | 'chat' | 'tools' | 'log' | 'admin';

export interface CategoryMeta {
  id: FaultCategory;
  labelAr: string;
  shortDesc: string;
}

export interface ComponentMeta {
  id: AcComponentId;
  labelAr: string;
  zone: 'indoor' | 'between' | 'outdoor';
  description: string;
}
