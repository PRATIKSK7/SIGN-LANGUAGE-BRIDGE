import { useRef, useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useHandDetection } from "@/hooks/useHandDetection";
import {
  useCreatePrediction,
  useGetSettings,
  getGetSettingsQueryKey,
  getListPredictionsQueryKey,
  getGetAnalyticsSummaryQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { isSpeechSupported } from "@/lib/tts";
import { DETECTABLE_SIGNS } from "@/data/signs";
import {
  Camera, CameraOff, Volume2, VolumeX, Trash2, Copy, Download,
  RotateCcw, AlertTriangle, CheckCircle2, Zap, Clock, Gauge,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface HistoryEntry {
  id: number;
  gesture: string;
  confidence: number;
  time: Date;
}

let historyCounter = 0;

export default function Detect() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const lastGestureRef = useRef<string | null>(null);
  const lastSaveRef = useRef<number>(0);

  const [sentence, setSentence] = useState<string[]>([]);
  const [liveHistory, setLiveHistory] = useState<HistoryEntry[]>([]);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string>("");
  const [ttsSpeed, setTtsSpeed] = useState(1.0);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const { data: settings } = useGetSettings({ query: { queryKey: getGetSettingsQueryKey() } });
  const createPrediction = useCreatePrediction();

  const { isDetecting, isInitializing, currentGesture, confidence, fps, latencyMs, startDetection, stopDetection, error } =
    useHandDetection({ videoRef, canvasRef });

  useEffect(() => {
    const loadVoices = () => {
      const v = window.speechSynthesis?.getVoices() ?? [];
      const enVoices = v.filter((vx) => vx.lang.startsWith("en"));
      setVoices(enVoices);
      if (enVoices.length > 0 && !selectedVoice) setSelectedVoice(enVoices[0].voiceURI);
    };
    loadVoices();
    window.speechSynthesis?.addEventListener("voiceschanged", loadVoices);
    return () => window.speechSynthesis?.removeEventListener("voiceschanged", loadVoices);
  }, [selectedVoice]);

  useEffect(() => {
    if (!isDetecting || !currentGesture || currentGesture === "None") return;
    if (currentGesture === lastGestureRef.current) return;
    const now = Date.now();
    if (now - lastSaveRef.current < 1500) return;

    lastGestureRef.current = currentGesture;
    lastSaveRef.current = now;

    setSentence((prev) => [...prev, currentGesture]);
    setLiveHistory((prev) => [
      { id: ++historyCounter, gesture: currentGesture, confidence, time: new Date() },
      ...prev,
    ].slice(0, 20));

    if (settings?.autoSpeak && isSpeechSupported()) {
      speakText(currentGesture);
    }

    createPrediction.mutate(
      { data: { gesture: currentGesture, confidence, text: currentGesture, language: settings?.language ?? "en" } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListPredictionsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetAnalyticsSummaryQueryKey() });
        },
      }
    );
  }, [currentGesture, isDetecting, confidence, settings, createPrediction, queryClient]);

  const speakText = useCallback((text: string) => {
    if (!isSpeechSupported()) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.rate = ttsSpeed;
    if (selectedVoice) {
      const voice = voices.find((v) => v.voiceURI === selectedVoice);
      if (voice) utt.voice = voice;
    }
    utt.onstart = () => setIsSpeaking(true);
    utt.onend = () => setIsSpeaking(false);
    utt.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utt);
  }, [ttsSpeed, selectedVoice, voices]);

  const handleStopSpeech = () => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  };

  const handleToggle = async () => {
    if (isDetecting) stopDetection();
    else await startDetection();
  };

  const handleUndo = () => setSentence((prev) => prev.slice(0, -1));
  const handleClear = () => setSentence([]);
  const handleClearHistory = () => setLiveHistory([]);

  const handleCopySentence = async () => {
    if (sentence.length === 0) return;
    await navigator.clipboard.writeText(sentence.join(" "));
    toast({ title: "Sentence copied to clipboard" });
  };

  const handleExportSentence = () => {
    const text = sentence.join(" ");
    if (!text) return;
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "signs.txt"; a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportHistory = () => {
    if (liveHistory.length === 0) return;
    const rows = ["Time,Gesture,Confidence", ...liveHistory.map(
      (h) => `${h.time.toLocaleTimeString()},${h.gesture},${(h.confidence * 100).toFixed(0)}%`
    )].join("\n");
    const blob = new Blob([rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "detection-history.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  const confidencePct = Math.round(confidence * 100);
  const isStable = confidence >= 0.85;

  return (
    <Layout>
      <div className="p-4 flex flex-col gap-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-xl font-bold">Live Detection</h1>
            <p className="text-muted-foreground text-sm">Real-time ASL gesture recognition</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {isDetecting && (
              <>
                <Badge variant="outline" className="gap-1 font-mono text-xs border-primary/30 text-primary">
                  <Gauge className="h-3 w-3" />{fps} FPS
                </Badge>
                <Badge variant="outline" className="gap-1 font-mono text-xs border-primary/30 text-primary">
                  <Clock className="h-3 w-3" />{latencyMs}ms
                </Badge>
                {isStable && confidence > 0 && (
                  <Badge className="gap-1 text-xs bg-green-500/20 text-green-400 border-green-500/30">
                    <CheckCircle2 className="h-3 w-3" />Stable
                  </Badge>
                )}
              </>
            )}
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            <AlertTriangle className="h-4 w-4 flex-shrink-0" />{error}
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-[1fr,300px,256px] gap-4">

          {/* ── LEFT: Camera ── */}
          <div className="flex flex-col gap-3">
            <div className="relative rounded-xl overflow-hidden border border-border bg-black aspect-video">
              <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" playsInline muted />
              <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
              {!isDetecting && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/70">
                  <div className="text-center">
                    <Camera className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground text-sm">Camera not active</p>
                  </div>
                </div>
              )}
              {isDetecting && (
                <div className="absolute top-3 left-3 flex items-center gap-2 px-2 py-1 rounded-md bg-black/60 backdrop-blur-sm">
                  <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-xs text-white font-mono">LIVE</span>
                </div>
              )}
              {isDetecting && confidence > 0 && (
                <div className="absolute top-3 right-3 px-2 py-1 rounded-md bg-black/60 backdrop-blur-sm">
                  <span className="text-xs font-mono text-primary">{confidencePct}%</span>
                </div>
              )}
            </div>

            <Button
              onClick={handleToggle}
              disabled={isInitializing}
              variant={isDetecting ? "destructive" : "default"}
              className="w-full gap-2"
            >
              {isInitializing ? (
                <><div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />Loading AI model...</>
              ) : isDetecting ? (
                <><CameraOff className="h-4 w-4" />Stop Detection</>
              ) : (
                <><Camera className="h-4 w-4" />Start Detection</>
              )}
            </Button>

            <div className="rounded-lg border border-border bg-muted/20 p-3 text-xs text-muted-foreground space-y-1">
              <p className="font-semibold text-foreground text-xs mb-1.5">Detection tips</p>
              <p>• Hold each gesture steady for 1–2 seconds</p>
              <p>• Ensure good lighting on your hand</p>
              <p>• Keep hand centered in the frame</p>
              <p>• Confidence &gt; 85% = stable detection</p>
            </div>
          </div>

          {/* ── CENTER: Detection + Sentence + TTS ── */}
          <div className="flex flex-col gap-3">
            {/* Detection card */}
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-xs text-muted-foreground font-mono mb-2">DETECTED GESTURE</p>
              <AnimatePresence mode="wait">
                {currentGesture && currentGesture !== "None" ? (
                  <motion.div
                    key={currentGesture}
                    initial={{ opacity: 0, scale: 0.8, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 1.1 }}
                    className="flex items-center gap-3 mb-3"
                  >
                    <span className="text-3xl font-bold text-primary font-mono">{currentGesture}</span>
                  </motion.div>
                ) : (
                  <p className="text-muted-foreground text-sm mb-3">
                    {isDetecting ? "Waiting for gesture…" : "No gesture detected"}
                  </p>
                )}
              </AnimatePresence>

              {isDetecting && (
                <>
                  <div className="flex justify-between text-xs text-muted-foreground mb-1">
                    <span>Confidence</span>
                    <span className={`font-mono ${isStable ? "text-green-400" : "text-yellow-400"}`}>
                      {confidencePct}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-border mb-2">
                    <motion.div
                      className={`h-1.5 rounded-full ${isStable ? "bg-green-500" : "bg-yellow-500"}`}
                      animate={{ width: `${confidencePct}%` }}
                      transition={{ duration: 0.2 }}
                    />
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Status</span>
                    <span className={`font-mono ${isStable ? "text-green-400" : "text-yellow-400"}`}>
                      {confidence > 0 ? (isStable ? "Stable ✓" : "Unstable") : "—"}
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Sentence builder */}
            <div className="rounded-xl border border-border bg-card p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground font-mono">SENTENCE BUILDER</p>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleUndo} title="Undo last">
                    <RotateCcw className="h-3 w-3" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleClear} title="Clear all">
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>

              <div className="min-h-[60px]">
                {sentence.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {sentence.map((word, i) => (
                      <Badge key={i} variant="secondary" className="text-xs font-mono">
                        {word}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm">Detected gestures appear here…</p>
                )}
              </div>

              {sentence.length > 0 && (
                <div className="flex gap-2 pt-1 border-t border-border">
                  <Button variant="outline" size="sm" className="flex-1 gap-1 text-xs" onClick={handleCopySentence}>
                    <Copy className="h-3 w-3" />Copy
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1 gap-1 text-xs" onClick={handleExportSentence}>
                    <Download className="h-3 w-3" />Export
                  </Button>
                </div>
              )}
            </div>

            {/* TTS controls */}
            {isSpeechSupported() && (
              <div className="rounded-xl border border-border bg-card p-4 flex flex-col gap-3">
                <p className="text-xs text-muted-foreground font-mono">TEXT TO SPEECH</p>

                {voices.length > 0 && (
                  <Select value={selectedVoice} onValueChange={setSelectedVoice}>
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue placeholder="Select voice" />
                    </SelectTrigger>
                    <SelectContent>
                      {voices.map((v) => (
                        <SelectItem key={v.voiceURI} value={v.voiceURI} className="text-xs">
                          {v.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}

                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground w-10">Speed</span>
                  <Slider
                    min={0.5} max={2} step={0.1}
                    value={[ttsSpeed]}
                    onValueChange={([v]) => setTtsSpeed(v)}
                    className="flex-1"
                  />
                  <span className="text-xs font-mono text-muted-foreground w-8">{ttsSpeed.toFixed(1)}x</span>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline" size="sm"
                    className="flex-1 gap-1 text-xs"
                    onClick={() => sentence.length > 0 && speakText(sentence.join(" "))}
                    disabled={sentence.length === 0 || isSpeaking}
                  >
                    <Volume2 className="h-3 w-3" />
                    {isSpeaking ? "Speaking…" : "Speak"}
                  </Button>
                  <Button
                    variant="outline" size="sm"
                    className="gap-1 text-xs"
                    onClick={handleStopSpeech}
                    disabled={!isSpeaking}
                  >
                    <VolumeX className="h-3 w-3" />Stop
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* ── RIGHT: Supported Signs + Live History ── */}
          <div className="flex flex-col gap-3">
            {/* Supported signs */}
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-xs text-muted-foreground font-mono mb-3">SUPPORTED SIGNS</p>
              <div className="space-y-1">
                {DETECTABLE_SIGNS.map((sign) => {
                  const isActive = currentGesture === sign.name && isDetecting;
                  return (
                    <div
                      key={sign.id}
                      className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-sm transition-all ${
                        isActive
                          ? "bg-primary/15 border border-primary/30 text-primary"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <span className="text-base leading-none">{sign.emoji}</span>
                      <span className="font-medium">{sign.name}</span>
                      {isActive && <Zap className="h-3 w-3 ml-auto animate-pulse" />}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Live history */}
            <div className="rounded-xl border border-border bg-card p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground font-mono">LIVE HISTORY</p>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleClearHistory} title="Clear history">
                    <Trash2 className="h-3 w-3" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleExportHistory} title="Export CSV" disabled={liveHistory.length === 0}>
                    <Download className="h-3 w-3" />
                  </Button>
                </div>
              </div>

              <div className="space-y-1 max-h-64 overflow-y-auto">
                {liveHistory.length === 0 ? (
                  <p className="text-muted-foreground text-xs">No detections yet…</p>
                ) : (
                  liveHistory.map((entry) => (
                    <div key={entry.id} className="flex items-center gap-2 text-xs py-1 border-b border-border/50 last:border-0">
                      <span className="text-muted-foreground font-mono tabular-nums">
                        {entry.time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                      </span>
                      <span className="font-medium text-foreground flex-1">{entry.gesture}</span>
                      <span className="text-muted-foreground font-mono">{Math.round(entry.confidence * 100)}%</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
