import type { PhotoDetails } from "./photos";
export type PrivacyLevel = "private" | "family" | "public";

export type MediaType = "photo" | "audio" | "video" | "document";

export type LifeEventType =
  | "birth"
  | "education"
  | "migration"
  | "career"
  | "marriage"
  | "military"
  | "achievement"
  | "other"
  | "death";

export interface ArchiveOwner {
  id: string;
  displayName: string;
  email?: string;
}

export interface ArchiveSettings {
  defaultStoryPrivacy: PrivacyLevel;
}

export interface SourceCitation {
  id: string;
  title: string;
  url?: string;
  description?: string;
  recordedAt: string;
  recordedBy?: string;
}

export interface MediaAsset {
  transcript?: MediaTranscript;
  photo?: PhotoDetails;
  id: string;
  title: string;
  type: MediaType;
  url: string;
  capturedAt?: string;
  notes?: string;
}
export interface TranscriptSegment {
  id: string;
  text: string;
  start: number;
  end: number | null;
}
export interface MediaTranscript {
  text: string;
  language: string;
  segments: TranscriptSegment[];
  createdAt: string;
}

export interface LifeEvent {
  id: string;
  personId: string;
  type: LifeEventType;
  description: string;
  date?: string;
  place?: string;
  sourceIds: string[];
}

export interface Story {
  favourites?: FavouriteMoment[];
  interview?: { sessionId: string; topic: string; questionId: string };
  id: string;
  personId: string;
  title: string;
  narrative: string;
  narratorName?: string;
  capturedAt: string;
  tags: string[];
  privacy: PrivacyLevel;
  mediaIds: string[];
  sourceIds: string[];
}
export interface FavouriteMoment {
  id: string;
  quote: string;
  note?: string;
  mediaId?: string;
  start?: number;
  end?: number;
  createdAt: string;
}

export interface Person {
  id: string;
  givenName: string;
  familyName: string;
  preferredName?: string;
  relationshipToYou?: string;
  gender?: string;
  isLiving: boolean;
  consentToShare: boolean;
  birthDate?: string;
  deathDate?: string;
  birthPlace?: string;
  biography?: string;
  photoUrl?: string;
  notes?: string;
  parentIds: string[];
  spouseIds: string[];
  childIds: string[];
  storyIds: string[];
  eventIds: string[];
}

export interface FamilyArchive {
  schemaVersion: number;
  archiveId: string;
  createdAt: string;
  updatedAt: string;
  owner: ArchiveOwner;
  settings: ArchiveSettings;
  people: Person[];
  stories: Story[];
  media: MediaAsset[];
  events: LifeEvent[];
  sources: SourceCitation[];
  tags: string[];
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export interface IntegrityRecord {
  archiveHash: string;
  algorithm: "sha256";
  generatedAt: string;
}

export interface BackupSnapshot {
  fileName: string;
  createdAt: string;
  sizeBytes: number;
}
