import { useState, useCallback } from "react";
import { Upload, Loader2, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

const ACCEPTED_FORMATS = [".mp3", ".wav", ".m4a", ".ogg", ".webm", ".flac", ".aac"];
const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB

export function UploadZone() {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const transcribeMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("audio", file);
      return apiRequest("POST", "/api/transcriptions", formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transcriptions"] });
      toast({
        title: "Transcription complete",
        description: "Your audio has been transcribed successfully.",
      });
      setSelectedFile(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Transcription failed",
        description: error.message || "Failed to transcribe audio. Please try again.",
        variant: "destructive",
      });
    },
  });

  const validateFile = (file: File): boolean => {
    const extension = "." + file.name.split(".").pop()?.toLowerCase();
    
    if (!ACCEPTED_FORMATS.includes(extension)) {
      toast({
        title: "Invalid file format",
        description: `Please upload one of the following formats: ${ACCEPTED_FORMATS.join(", ")}`,
        variant: "destructive",
      });
      return false;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast({
        title: "File too large",
        description: "Maximum file size is 25MB. Please upload a smaller file.",
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  const handleFile = useCallback((file: File) => {
    if (validateFile(file)) {
      setSelectedFile(file);
      transcribeMutation.mutate(file);
    }
  }, [transcribeMutation]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFile(files[0]);
    }
  }, [handleFile]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  }, [handleFile]);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <Card className="p-8">
      <div
        className={`
          min-h-48 rounded-md border-2 border-dashed transition-colors
          ${isDragging ? "border-primary bg-primary/5" : "border-border"}
          ${transcribeMutation.isPending ? "pointer-events-none opacity-50" : ""}
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <label className="flex min-h-48 cursor-pointer flex-col items-center justify-center p-6 hover-elevate active-elevate-2">
          <input
            type="file"
            className="hidden"
            accept={ACCEPTED_FORMATS.join(",")}
            onChange={handleFileInput}
            disabled={transcribeMutation.isPending}
            data-testid="input-file"
          />

          {transcribeMutation.isPending ? (
            <div className="flex flex-col items-center space-y-4">
              <Loader2 className="h-16 w-16 animate-spin text-primary" />
              <div className="text-center">
                <p className="text-lg font-medium">Transcribing audio...</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {selectedFile?.name}
                </p>
              </div>
            </div>
          ) : transcribeMutation.isSuccess ? (
            <div className="flex flex-col items-center space-y-4">
              <CheckCircle2 className="h-16 w-16 text-green-500" />
              <div className="text-center">
                <p className="text-lg font-medium">Transcription complete!</p>
              </div>
            </div>
          ) : (
            <>
              <Upload className="h-16 w-16 text-muted-foreground mb-4" />
              <p className="text-lg font-medium mb-2">
                Drag audio files or click to browse
              </p>
              <p className="text-sm text-muted-foreground text-center mb-4">
                Supported formats: MP3, WAV, M4A, OGG, and more
              </p>
              <div className="rounded-md bg-muted px-3 py-1">
                <p className="text-xs text-muted-foreground">
                  Maximum file size: 25MB
                </p>
              </div>
            </>
          )}
        </label>
      </div>

      {selectedFile && !transcribeMutation.isPending && !transcribeMutation.isSuccess && (
        <div className="mt-4 flex items-center justify-between rounded-md border bg-card p-4">
          <div className="flex-1 min-w-0">
            <p className="truncate font-medium">{selectedFile.name}</p>
            <p className="text-sm text-muted-foreground">
              {formatFileSize(selectedFile.size)}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSelectedFile(null)}
            data-testid="button-remove-file"
          >
            Remove
          </Button>
        </div>
      )}

      <div className="mt-6 rounded-md border border-border bg-muted/50 p-4">
        <div className="flex items-start gap-2">
          <div className="mt-0.5 rounded-full bg-primary/10 p-1">
            <svg
              className="h-4 w-4 text-primary"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium">Note</p>
            <p className="text-sm text-muted-foreground mt-1">
              Audio files are automatically processed for transcription and are not saved on the server.
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
