import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Mic, Upload, FileAudio, Search, X } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RecordingPanel } from "@/components/recording-panel";
import { UploadZone } from "@/components/upload-zone";
import { TranscriptionCard } from "@/components/transcription-card";
import { EmptyState } from "@/components/empty-state";
import type { Transcription } from "@shared/schema";

export default function Home() {
  const [activeTab, setActiveTab] = useState<"record" | "upload">("record");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timeout);
  }, [searchQuery]);

  const { data: transcriptions, isLoading } = useQuery<Transcription[]>({
    queryKey: ["/api/transcriptions", debouncedSearch],
    queryFn: async () => {
      const url = debouncedSearch 
        ? `/api/transcriptions?search=${encodeURIComponent(debouncedSearch)}`
        : "/api/transcriptions";
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch transcriptions");
      return response.json();
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary">
              <Mic className="h-5 w-5 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight">Audio to Text Transcription</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-7xl px-4 py-8 md:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <p className="text-muted-foreground">
            Record your voice or speak to transcribe audio to text instantly
          </p>
        </div>

        <section className="mb-16">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "record" | "upload")} className="w-full">
            <div className="flex justify-center mb-8">
              <TabsList className="grid w-full max-w-md grid-cols-2">
                <TabsTrigger value="record" className="gap-2" data-testid="tab-record">
                  <Mic className="h-4 w-4" />
                  Record Audio
                </TabsTrigger>
                <TabsTrigger value="upload" className="gap-2" data-testid="tab-upload">
                  <Upload className="h-4 w-4" />
                  Upload Audio File
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="mx-auto max-w-4xl">
              <TabsContent value="record" className="mt-0">
                <RecordingPanel />
              </TabsContent>

              <TabsContent value="upload" className="mt-0">
                <UploadZone />
              </TabsContent>
            </div>
          </Tabs>
        </section>

        <section className="py-8">
          <div className="mb-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold tracking-tight">Recent Transcriptions</h2>
            </div>
            
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search transcriptions by filename or content..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-9"
                data-testid="input-search-transcriptions"
              />
              {searchQuery && (
                <Button
                  size="icon"
                  variant="ghost"
                  className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2"
                  onClick={() => {
                    setSearchQuery("");
                    setDebouncedSearch("");
                  }}
                  data-testid="button-clear-search"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
            
            {debouncedSearch && (
              <p className="text-sm text-muted-foreground">
                {transcriptions?.length || 0} result{transcriptions?.length !== 1 ? 's' : ''} found for "{debouncedSearch}"
              </p>
            )}
          </div>

          {isLoading ? (
            <div className="grid gap-6 md:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <Card key={i} className="h-48 animate-pulse bg-card" />
              ))}
            </div>
          ) : !transcriptions || transcriptions.length === 0 ? (
            <EmptyState
              icon={FileAudio}
              title="No Transcriptions Yet"
              description="Start recording to see your transcriptions here"
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {transcriptions.map((transcription) => (
                <TranscriptionCard key={transcription.id} transcription={transcription} />
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="mt-auto border-t py-6">
        <div className="container px-6 text-center text-sm text-muted-foreground">
          Supported formats: MP3, WAV, M4A, OGG, and more
        </div>
      </footer>
    </div>
  );
}
