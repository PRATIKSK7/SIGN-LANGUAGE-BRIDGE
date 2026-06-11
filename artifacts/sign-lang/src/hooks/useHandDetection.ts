import { useState, useEffect, useRef, useCallback } from "react";
import { HandDetector, type DetectionResult } from "@/lib/handDetector";
import { classifyGesture } from "@/lib/gestureClassifier";

interface UseHandDetectionOptions {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
}

interface UseHandDetectionResult {
  isDetecting: boolean;
  isInitializing: boolean;
  currentGesture: string | null;
  rawGesture: string | null;
  confidence: number;
  landmarks: number[][];
  fps: number;
  latencyMs: number;
  startDetection: () => Promise<void>;
  stopDetection: () => void;
  error: string | null;
}

const SMOOTHING_WINDOW = 5;

function majorityVote(items: string[]): string {
  if (items.length === 0) return "None";
  const counts: Record<string, number> = {};
  for (const item of items) counts[item] = (counts[item] || 0) + 1;
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
}

export function useHandDetection({ videoRef, canvasRef }: UseHandDetectionOptions): UseHandDetectionResult {
  const detectorRef = useRef<HandDetector | null>(null);
  const rafRef = useRef<number>(0);
  const gestureBufferRef = useRef<string[]>([]);
  const fpsTimestampsRef = useRef<number[]>([]);
  const lastFpsUpdateRef = useRef<number>(0);

  const [isDetecting, setIsDetecting] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [currentGesture, setCurrentGesture] = useState<string | null>(null);
  const [rawGesture, setRawGesture] = useState<string | null>(null);
  const [confidence, setConfidence] = useState(0);
  const [landmarks, setLandmarks] = useState<number[][]>([]);
  const [fps, setFps] = useState(0);
  const [latencyMs, setLatencyMs] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const drawLandmarks = useCallback((result: DetectionResult, video: HTMLVideoElement) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!result.landmarks.length) return;

    ctx.strokeStyle = "#00e5ff";
    ctx.fillStyle = "#00e5ff";
    ctx.lineWidth = 2;

    const lm = result.landmarks;
    const connections: [number, number][] = [
      [0,1],[1,2],[2,3],[3,4],
      [0,5],[5,6],[6,7],[7,8],
      [0,9],[9,10],[10,11],[11,12],
      [0,13],[13,14],[14,15],[15,16],
      [0,17],[17,18],[18,19],[19,20],
      [5,9],[9,13],[13,17],
    ];

    for (const [a, b] of connections) {
      if (!lm[a] || !lm[b]) continue;
      ctx.beginPath();
      ctx.moveTo(lm[a][0] * canvas.width, lm[a][1] * canvas.height);
      ctx.lineTo(lm[b][0] * canvas.width, lm[b][1] * canvas.height);
      ctx.stroke();
    }

    for (const point of lm) {
      ctx.beginPath();
      ctx.arc(point[0] * canvas.width, point[1] * canvas.height, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [canvasRef]);

  const detect = useCallback(() => {
    const video = videoRef.current;
    if (!video || !detectorRef.current) return;

    const frameStart = performance.now();
    const result = detectorRef.current.detect(video);

    if (result) {
      const frameEnd = performance.now();
      const latency = Math.round(frameEnd - frameStart);

      gestureBufferRef.current.push(result.gesture);
      if (gestureBufferRef.current.length > SMOOTHING_WINDOW) {
        gestureBufferRef.current.shift();
      }

      const smoothedRaw = majorityVote(gestureBufferRef.current);
      const smoothedClassified = classifyGesture(smoothedRaw);

      setRawGesture(smoothedRaw);
      setCurrentGesture(smoothedClassified);
      setConfidence(result.confidence);
      setLandmarks(result.landmarks);
      setLatencyMs(latency);
      drawLandmarks(result, video);
    }

    const now = performance.now();
    fpsTimestampsRef.current.push(now);
    if (fpsTimestampsRef.current.length > 60) {
      fpsTimestampsRef.current.shift();
    }

    if (now - lastFpsUpdateRef.current > 500 && fpsTimestampsRef.current.length >= 2) {
      const first = fpsTimestampsRef.current[0];
      const last = fpsTimestampsRef.current[fpsTimestampsRef.current.length - 1];
      const elapsed = (last - first) / 1000;
      const calculatedFps = Math.round((fpsTimestampsRef.current.length - 1) / elapsed);
      setFps(Math.min(calculatedFps, 60));
      lastFpsUpdateRef.current = now;
    }

    rafRef.current = requestAnimationFrame(detect);
  }, [videoRef, drawLandmarks]);

  const startDetection = useCallback(async () => {
    setError(null);
    setIsInitializing(true);
    try {
      if (!detectorRef.current) {
        const detector = new HandDetector();
        await detector.initialize();
        detectorRef.current = detector;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        await video.play();
      }

      gestureBufferRef.current = [];
      fpsTimestampsRef.current = [];
      setIsInitializing(false);
      setIsDetecting(true);
      rafRef.current = requestAnimationFrame(detect);
    } catch (err) {
      setIsInitializing(false);
      if (err instanceof DOMException && err.name === "NotAllowedError") {
        setError("Camera access denied. Please allow camera access and try again.");
      } else if (err instanceof DOMException && err.name === "NotFoundError") {
        setError("No camera found. Please connect a webcam and try again.");
      } else {
        setError(err instanceof Error ? err.message : "Failed to start detection");
      }
    }
  }, [detect, videoRef]);

  const stopDetection = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    setIsDetecting(false);
    setCurrentGesture(null);
    setRawGesture(null);
    setConfidence(0);
    setLandmarks([]);
    setFps(0);
    setLatencyMs(0);
    gestureBufferRef.current = [];
    fpsTimestampsRef.current = [];

    const video = videoRef.current;
    if (video?.srcObject) {
      const stream = video.srcObject as MediaStream;
      stream.getTracks().forEach((t) => t.stop());
      video.srcObject = null;
    }

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, [videoRef, canvasRef]);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
      detectorRef.current?.destroy();
      const video = videoRef.current;
      if (video?.srcObject) {
        const stream = video.srcObject as MediaStream;
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [videoRef]);

  return {
    isDetecting,
    isInitializing,
    currentGesture,
    rawGesture,
    confidence,
    landmarks,
    fps,
    latencyMs,
    startDetection,
    stopDetection,
    error,
  };
}
