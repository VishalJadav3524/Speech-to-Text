import { format } from "date-fns";
import { Copy, Trash2, Clock } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { Transcription } from "@shared/schema";

interface TranscriptionCardProps {
  transcription: Transcription;
}

export function TranscriptionCard({ transcription }: TranscriptionCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("DELETE", `/api/transcriptions/${transcription.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transcriptions"] });
      toast({
        title: "Transcription deleted",
        description: "The transcription has been removed.",
      });
    },
    onError: () => {
      toast({
        title: "Delete failed",
        description: "Failed to delete transcription. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(transcription.text);
      toast({
        title: "Copied to clipboard",
        description: "Transcription text has been copied.",
      });
    } catch (error) {
      toast({
        title: "Copy failed",
        description: "Failed to copy text to clipboard.",
        variant: "destructive",
      });
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <Card className="hover-elevate transition-all">
      <CardHeader className="space-y-0 pb-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold truncate" data-testid={`text-filename-${transcription.id}`}>
              {transcription.filename}
            </h3>
            <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span className="font-mono">{formatDuration(transcription.duration)}</span>
            </div>
          </div>
          <Badge variant="secondary" className="shrink-0">
            {format(new Date(transcription.createdAt), "MMM d, h:mm a")}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="pb-4">
        <div className="max-h-32 overflow-y-auto rounded-md bg-muted/50 p-4">
          <p className="text-sm leading-relaxed whitespace-pre-wrap" data-testid={`text-transcription-${transcription.id}`}>
            {transcription.text}
          </p>
        </div>
      </CardContent>

      <CardFooter className="flex gap-2 pt-4 border-t">
        <Button
          variant="outline"
          size="sm"
          onClick={handleCopy}
          className="flex-1"
          data-testid={`button-copy-${transcription.id}`}
        >
          <Copy className="mr-2 h-4 w-4" />
          Copy
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => deleteMutation.mutate()}
          disabled={deleteMutation.isPending}
          className="flex-1"
          data-testid={`button-delete-${transcription.id}`}
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
        </Button>
      </CardFooter>
    </Card>
  );
}
