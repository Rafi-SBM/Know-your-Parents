import { StudioNav } from "@/components/studio-nav";
import { readArchive } from "@/lib/archive-storage";
import { IngestionLabWrapper } from "@/components/ingestion-lab-wrapper";

export default async function StudioIngestionPage() {
  const { archive } = await readArchive();

  return (
    <div className="min-h-screen bg-[#202124] text-[#FFFFFF] flex flex-col font-sans">
      <StudioNav />

      <main className="max-w-7xl mx-auto w-full px-4 md:px-8 py-8 flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#3C4043] pb-6">
          <div>
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#8AB4F8]">Google Document AI Pipeline</span>
            <h1 className="text-3xl md:text-4xl font-medium text-[#FFFFFF] pt-1">
              Multimodal Processing & Document OCR
            </h1>
            <p className="text-sm text-[#BDC1C6] pt-1">
              Upload audio, documents, scans, or text to inspect transcription, OCR text extraction, chunking, and metadata normalization.
            </p>
          </div>
        </div>

        <IngestionLabWrapper people={archive.people} />
      </main>
    </div>
  );
}
