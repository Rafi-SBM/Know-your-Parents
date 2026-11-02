import { FamilyArchive, Story } from "@/lib/archive-types";

export type IngestionModality =
  | "text"
  | "transcript"
  | "document"
  | "image"
  | "audio"
  | "video"
  | "unknown";

export interface IngestionChunk {
  index: number;
  text: string;
  characterCount: number;
  strategy?: string;
}

export interface IngestionPreview {
  uploadToken: string;
  originalFileName: string;
  storedFileName: string;
  mimeType: string;
  modality: IngestionModality;
  mediaType: "photo" | "audio" | "video" | "document";
  sourceUrl: string;
  sourceTitle: string;
  textLength: number;
  extractedText: string;
  summary: string;
  suggestedStoryTitle: string;
  suggestedTags: string[];
  inferredYears: string[];
  suggestedPlaces?: string[];
  warnings: string[];
  chunks: IngestionChunk[];
  createdAt: string;
  extractionMethod?: string;
  normalizationMethod?: string;
  processingStages?: string[];
}

export interface PreviewArchiveInput {
  personId: string;
  title?: string;
  narratorName?: string;
  privacy?: Story["privacy"];
}

export interface CommitIngestionInput {
  preview: IngestionPreview;
  personId: string;
  title?: string;
  narratorName?: string;
  privacy: Story["privacy"];
}

export interface CommitIngestionResult {
  archive: FamilyArchive;
  validation: {
    isValid: boolean;
    errors: string[];
  };
  storyId: string;
  sourceId: string;
  mediaId: string;
}
