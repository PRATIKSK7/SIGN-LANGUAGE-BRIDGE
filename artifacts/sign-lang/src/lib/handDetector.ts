import { FilesetResolver, GestureRecognizer } from "@mediapipe/tasks-vision";

export interface DetectionResult {
  gesture: string;
  confidence: number;
  landmarks: number[][];
}

const WASM_PATH = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm";
const MODEL_PATH = "https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task";

export class HandDetector {
  private recognizer: GestureRecognizer | null = null;
  private lastVideoTime = -1;

  async initialize(): Promise<void> {
    const vision = await FilesetResolver.forVisionTasks(WASM_PATH);
    this.recognizer = await GestureRecognizer.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: MODEL_PATH,
        delegate: "GPU",
      },
      runningMode: "VIDEO",
      numHands: 1,
    });
  }

  detect(video: HTMLVideoElement): DetectionResult | null {
    if (!this.recognizer || video.currentTime === this.lastVideoTime) return null;

    this.lastVideoTime = video.currentTime;
    const results = this.recognizer.recognizeForVideo(video, Date.now());

    if (!results.gestures?.length || !results.gestures[0]?.length) return null;

    const gesture = results.gestures[0][0];
    const landmarks = results.landmarks?.[0]?.map((lm) => [lm.x, lm.y, lm.z]) ?? [];

    return {
      gesture: gesture.categoryName,
      confidence: gesture.score,
      landmarks,
    };
  }

  destroy(): void {
    if (this.recognizer) {
      this.recognizer.close();
      this.recognizer = null;
    }
  }
}
