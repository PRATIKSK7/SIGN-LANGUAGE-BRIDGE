import { useRef, useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { useHandDetection } from "@/hooks/useHandDetection";
import { DETECTABLE_SIGNS, type SignData } from "@/data/signs";
import {
  Camera, CameraOff, Target, CheckCircle2, Hand, AlertTriangle,
  RotateCcw, ChevronRight, Trophy, Zap,
} from "lucide-react";

const MIN_CORRECT_CONFIDENCE = 0.7;
const SUCCESS_HOLD_FRAMES = 3;

interface PracticeStats {
  attempts: number;
  successes: number;
  bestConfidence: number;
  sessionTime: number;
}

function CoachingPanel({ sign, currentGesture, confidence, isDetecting }: {
  sign: SignData; currentGesture: string | null; confidence: number; isDetecting: boolean;
}) {
  const isMatch = currentGesture === sign.name;
  const confPct = Math.round(confidence * 100);

  return (
    <div className="rounded-xl border border-border bg-card p-4 flex flex-col gap-4">
      <p className="text-xs text-muted-foreground font-mono">REAL-TIME FEEDBACK</p>

      {!isDetecting ? (
        <p className="text-muted-foreground text-sm">Start detection to get feedback</p>
      ) : (
        <>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-muted-foreground">Your accuracy</span>
              <span className={`font-mono ${isMatch ? "text-green-400" : "text-yellow-400"}`}>
                {confPct}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-border">
              <motion.div
                className={`h-2 rounded-full transition-colors ${isMatch && confidence >= MIN_CORRECT_CONFIDENCE ? "bg-green-500" : "bg-yellow-500"}`}
                animate={{ width: `${confPct}%` }}
                transition={{ duration: 0.2 }}
              />
            </div>
          </div>

          <AnimatePresence mode="wait">
            {isMatch && confidence >= MIN_CORRECT_CONFIDENCE ? (
              <motion.div
                key="correct"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2 rounded-lg bg-green-500/15 border border-green-500/30 p-3"
              >
                <CheckCircle2 className="h-5 w-5 text-green-400 flex-shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-green-400">Correct!</p>
                  <p className="text-xs text-muted-foreground">Hold it steady to confirm</p>
                </div>
              </motion.div>
            ) : currentGesture && currentGesture !== "None" ? (
              <motion.div
                key="wrong"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-lg bg-yellow-500/10 border border-yellow-500/20 p-3"
              >
                <p className="text-xs text-yellow-400 mb-1">Detected: <strong>{currentGesture}</strong></p>
                <p className="text-xs text-muted-foreground">Keep trying — aim for {sign.name}</p>
              </motion.div>
            ) : (
              <motion.div
                key="none"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-lg bg-muted/30 border border-border p-3"
              >
                <p className="text-xs text-muted-foreground">No hand detected — show your hand to the camera</p>
              </motion.div>
            )}
          </AnimatePresence>

          <div>
            <p className="text-xs text-muted-foreground font-mono mb-2">COACHING TIPS</p>
            <ul className="space-y-1.5">
              {sign.coachingTips.map((tip, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                  <Hand className="h-3 w-3 text-primary mt-0.5 flex-shrink-0" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}

export default function Practice() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [selectedSignId, setSelectedSignId] = useState<string>(DETECTABLE_SIGNS[0]?.id ?? "");
  const [stats, setStats] = useState<PracticeStats>({ attempts: 0, successes: 0, bestConfidence: 0, sessionTime: 0 });
  const [showSuccess, setShowSuccess] = useState(false);
  const [successCount, setSuccessCount] = useState(0);
  const correctFramesRef = useRef(0);
  const sessionStartRef = useRef<number | null>(null);
  const lastSuccessRef = useRef<number>(0);

  const { isDetecting, isInitializing, currentGesture, confidence, fps, startDetection, stopDetection, error } =
    useHandDetection({ videoRef, canvasRef });

  const selectedSign = DETECTABLE_SIGNS.find((s) => s.id === selectedSignId) ?? DETECTABLE_SIGNS[0];

  const handleToggle = async () => {
    if (isDetecting) {
      stopDetection();
      sessionStartRef.current = null;
    } else {
      sessionStartRef.current = Date.now();
      await startDetection();
    }
  };

  const handleReset = () => {
    setStats({ attempts: 0, successes: 0, bestConfidence: 0, sessionTime: 0 });
    setSuccessCount(0);
    correctFramesRef.current = 0;
  };

  useEffect(() => {
    if (!isDetecting || !currentGesture || !selectedSign) return;

    const isMatch = currentGesture === selectedSign.name;
    const isConfident = confidence >= MIN_CORRECT_CONFIDENCE;

    if (isMatch && isConfident) {
      correctFramesRef.current += 1;
      setStats((prev) => ({
        ...prev,
        bestConfidence: Math.max(prev.bestConfidence, confidence),
      }));
    } else {
      correctFramesRef.current = 0;
    }

    if (correctFramesRef.current >= SUCCESS_HOLD_FRAMES) {
      const now = Date.now();
      if (now - lastSuccessRef.current > 2000) {
        lastSuccessRef.current = now;
        correctFramesRef.current = 0;
        setStats((prev) => ({ ...prev, successes: prev.successes + 1, attempts: prev.attempts + 1 }));
        setSuccessCount((n) => n + 1);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 2000);
      }
    }
  }, [currentGesture, confidence, isDetecting, selectedSign]);

  useEffect(() => {
    if (!isDetecting) return;
    const interval = setInterval(() => {
      if (sessionStartRef.current) {
        setStats((prev) => ({ ...prev, sessionTime: Math.floor((Date.now() - sessionStartRef.current!) / 1000) }));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isDetecting]);

  const accuracyPct = stats.attempts > 0 ? Math.round((stats.successes / stats.attempts) * 100) : 0;

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  return (
    <Layout>
      <div className="p-6 max-w-5xl">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Target className="h-6 w-6 text-primary" />Practice Mode
            </h1>
            <p className="text-muted-foreground text-sm mt-1">Real-time gesture coaching with live feedback</p>
          </div>
          {isDetecting && (
            <Badge variant="outline" className="gap-1 font-mono text-xs border-primary/30 text-primary">
              <Zap className="h-3 w-3" />{fps} FPS
            </Badge>
          )}
        </div>

        {/* Sign selector */}
        <div className="rounded-xl border border-border bg-card p-4 mb-4 flex items-center gap-4 flex-wrap">
          <p className="text-sm font-medium text-muted-foreground">Target Sign:</p>
          <Select value={selectedSignId} onValueChange={(v) => { setSelectedSignId(v); handleReset(); }}>
            <SelectTrigger className="w-52">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DETECTABLE_SIGNS.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  <span className="flex items-center gap-2">
                    <span>{s.emoji}</span>
                    <span>{s.name}</span>
                    <Badge className="text-xs ml-1 border py-0 px-1.5">{s.difficulty}</Badge>
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="ghost" size="sm" className="gap-1 text-xs" onClick={handleReset}>
            <RotateCcw className="h-3 w-3" />Reset Stats
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr,340px] gap-4">

          {/* LEFT: Camera */}
          <div className="flex flex-col gap-3">
            <div className="relative rounded-xl overflow-hidden border border-border bg-black aspect-video">
              <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" playsInline muted />
              <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

              {!isDetecting && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/70">
                  <div className="text-center">
                    <Camera className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground">Start to begin practice</p>
                  </div>
                </div>
              )}

              {/* Live indicator */}
              {isDetecting && (
                <div className="absolute top-3 left-3 flex items-center gap-2 px-2 py-1 rounded-md bg-black/60 backdrop-blur-sm">
                  <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-xs text-white font-mono">LIVE</span>
                </div>
              )}

              {/* Target overlay */}
              {isDetecting && selectedSign && (
                <div className="absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-black/70 backdrop-blur-sm text-center">
                  <p className="text-xs text-muted-foreground">Target</p>
                  <p className="text-2xl">{selectedSign.emoji}</p>
                  <p className="text-xs font-mono text-primary">{selectedSign.name}</p>
                </div>
              )}

              {/* Success celebration */}
              <AnimatePresence>
                {showSuccess && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.5 }}
                    className="absolute inset-0 flex items-center justify-center pointer-events-none"
                  >
                    <div className="text-center">
                      <div className="text-7xl mb-2">🎉</div>
                      <div className="bg-green-500/90 text-white font-bold text-xl px-6 py-3 rounded-xl">
                        Perfect! #{successCount}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg p-3">
                <AlertTriangle className="h-4 w-4 flex-shrink-0" />{error}
              </div>
            )}

            <Button
              onClick={handleToggle}
              disabled={isInitializing}
              variant={isDetecting ? "destructive" : "default"}
              className="w-full gap-2"
            >
              {isInitializing ? (
                <><div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />Loading AI…</>
              ) : isDetecting ? (
                <><CameraOff className="h-4 w-4" />Stop Practice</>
              ) : (
                <><Camera className="h-4 w-4" />Start Practice</>
              )}
            </Button>

            {/* Session stats */}
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: "Successes", value: String(successCount), icon: Trophy },
                { label: "Best", value: `${Math.round(stats.bestConfidence * 100)}%`, icon: Zap },
                { label: "Accuracy", value: `${accuracyPct}%`, icon: Target },
                { label: "Time", value: formatTime(stats.sessionTime), icon: ChevronRight },
              ].map(({ label, value }) => (
                <div key={label} className="rounded-lg border border-border bg-card p-2.5 text-center">
                  <p className="text-lg font-bold text-primary">{value}</p>
                  <p className="text-xs text-muted-foreground">{label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: Target info + coaching */}
          <div className="flex flex-col gap-3">
            {/* Target sign info */}
            {selectedSign && (
              <div className="rounded-xl border border-border bg-card p-5 text-center">
                <div className="text-6xl mb-2">{selectedSign.emoji}</div>
                <h2 className="text-xl font-bold text-foreground">{selectedSign.name}</h2>
                <p className="text-sm text-muted-foreground mt-1">{selectedSign.description}</p>
                <div className="flex justify-center gap-2 mt-3">
                  <Badge className="text-xs border border-primary/30 text-primary bg-primary/10">
                    {selectedSign.difficulty}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {selectedSign.category}
                  </Badge>
                </div>
              </div>
            )}

            {/* Coaching */}
            {selectedSign && (
              <CoachingPanel
                sign={selectedSign}
                currentGesture={currentGesture}
                confidence={confidence}
                isDetecting={isDetecting}
              />
            )}

            {/* How to sign */}
            {selectedSign && (
              <div className="rounded-xl border border-border bg-card p-4 space-y-2">
                <p className="text-xs text-muted-foreground font-mono">HOW TO SIGN</p>
                {[
                  ["Hand", selectedSign.handPosition],
                  ["Fingers", selectedSign.fingerPlacement],
                  ["Palm", selectedSign.palmOrientation],
                  ["Move", selectedSign.movement],
                ].map(([label, value]) => (
                  <div key={label} className="flex gap-2 text-xs">
                    <span className="text-muted-foreground w-14 flex-shrink-0">{label}:</span>
                    <span className="text-foreground">{value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
