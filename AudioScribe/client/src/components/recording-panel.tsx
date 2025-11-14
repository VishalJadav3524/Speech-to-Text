import { useState, useRef, useEffect } from "react";
import { Mic, Square, Pause, Play, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export function RecordingPanel() {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [duration, setDuration] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioUrlRef = useRef<string | null>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    return () => {
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
    };
  }, []);

  const transcribeMutation = useMutation({
    mutationFn: async (blob: Blob) => {
      const formData = new FormData();
      formData.append("audio", blob, "recording.webm");
      return apiRequest("POST", "/api/transcriptions", formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transcriptions"] });
      toast({
        title: "Transcription complete",
        description: "Your audio has been transcribed successfully.",
      });
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = null;
      }
      setAudioBlob(null);
      setDuration(0);
    },
    onError: (error: Error) => {
      toast({
        title: "Transcription failed",
        description: error.message || "Failed to transcribe audio. Please try again.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (isRecording && !isPaused && analyserRef.current) {
      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
      const updateLevel = () => {
        if (!analyserRef.current || !isRecording || isPaused) return;
        analyserRef.current.getByteFrequencyData(dataArray);
        const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
        setAudioLevel(average / 255);
        requestAnimationFrame(updateLevel);
      };
      updateLevel();
    }
  }, [isRecording, isPaused]);

  useEffect(() => {
    if (isRecording && !isPaused) {
      timerRef.current = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording, isPaused]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const audioContext = new AudioContext();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      audioContextRef.current = audioContext;
      analyserRef.current = analyser;

      const mediaRecorder = new MediaRecorder(stream);
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setAudioBlob(blob);
        stream.getTracks().forEach((track) => track.stop());
        if (audioContextRef.current) {
          audioContextRef.current.close();
        }
      };

      mediaRecorder.start();
      mediaRecorderRef.current = mediaRecorder;
      setIsRecording(true);
      setIsPaused(false);
    } catch (error) {
      toast({
        title: "Microphone access denied",
        description: "Please allow microphone access to record audio.",
        variant: "destructive",
      });
    }
  };

  const togglePause = () => {
    if (!mediaRecorderRef.current) return;

    if (isPaused) {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
    } else {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
    setIsPaused(false);
    setAudioLevel(0);
  };

  const handleTranscribe = () => {
    if (audioBlob) {
      transcribeMutation.mutate(audioBlob);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <Card className="p-8">
      <div className="flex flex-col items-center space-y-6">
        {!isRecording && !audioBlob && (
          <div className="flex flex-col items-center space-y-6">
            <Button
              size="lg"
              onClick={startRecording}
              className="h-20 w-20 rounded-full p-0"
              data-testid="button-start-recording"
            >
              <Mic className="h-8 w-8" />
            </Button>
            <p className="text-sm text-muted-foreground">Click to start recording</p>
          </div>
        )}

        {isRecording && (
          <div className="flex w-full flex-col items-center space-y-6">
            <div className="relative flex h-20 w-20 items-center justify-center">
              <div
                className="absolute inset-0 rounded-full bg-primary/20 animate-ping"
                style={{ animationDuration: "2s" }}
              />
              <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-primary">
                <Mic className="h-8 w-8 text-primary-foreground" />
              </div>
            </div>

            <div className="w-full space-y-4">
              <div className="flex h-24 items-center justify-center rounded-md bg-muted/50">
                <div className="flex gap-1">
                  {Array.from({ length: 40 }).map((_, i) => (
                    <div
                      key={i}
                      className="w-1 rounded-full bg-primary transition-all duration-100"
                      style={{
                        height: `${Math.max(4, (Math.random() * audioLevel * 80 + 4))}px`,
                        opacity: audioLevel > 0.1 ? 1 : 0.3,
                      }}
                    />
                  ))}
                </div>
              </div>

              <div className="text-center">
                <div className="font-mono text-4xl font-semibold tabular-nums">
                  {formatDuration(duration)}
                </div>
                <Badge variant="secondary" className="mt-2">
                  {isPaused ? "Paused" : "Recording"}
                </Badge>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={togglePause}
                className="h-12 w-12"
                data-testid="button-pause-recording"
              >
                {isPaused ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
              </Button>
              <Button
                variant="destructive"
                size="icon"
                onClick={stopRecording}
                className="h-12 w-12"
                data-testid="button-stop-recording"
              >
                <Square className="h-5 w-5" />
              </Button>
            </div>
          </div>
        )}

        {audioBlob && !isRecording && (
          <div className="flex w-full flex-col items-center space-y-6">
            <div className="text-center">
              <div className="font-mono text-2xl font-semibold tabular-nums text-muted-foreground">
                {formatDuration(duration)}
              </div>
              <p className="mt-2 text-sm text-muted-foreground">Recording complete</p>
            </div>

            <audio 
              src={(() => {
                if (audioUrlRef.current) {
                  URL.revokeObjectURL(audioUrlRef.current);
                }
                audioUrlRef.current = URL.createObjectURL(audioBlob);
                return audioUrlRef.current;
              })()} 
              controls 
              className="w-full" 
              data-testid="audio-playback" 
            />

            <div className="flex w-full gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  if (audioUrlRef.current) {
                    URL.revokeObjectURL(audioUrlRef.current);
                    audioUrlRef.current = null;
                  }
                  setAudioBlob(null);
                  setDuration(0);
                }}
                className="flex-1"
                disabled={transcribeMutation.isPending}
                data-testid="button-discard"
              >
                Discard
              </Button>
              <Button
                onClick={handleTranscribe}
                disabled={transcribeMutation.isPending}
                className="flex-1"
                data-testid="button-transcribe"
              >
                {transcribeMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Transcribing...
                  </>
                ) : (
                  "Transcribe"
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
