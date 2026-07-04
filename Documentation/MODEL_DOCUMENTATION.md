# AI Model Documentation

## Model Overview
- **Model Name:** MediaPipe GestureRecognizer
- **Provider:** Google MediaPipe (Tasks Vision)
- **Framework:** TensorFlow Lite / WebAssembly
- **Location:** Hosted via CDN and executed entirely in the client's browser using the WebGL/GPU delegate.

## Input / Output
- **Input:** Real-time video frames from the user's webcam (`HTMLVideoElement`).
- **Output:** Hand landmarks (21 3D coordinates per hand) and a discrete classification label (e.g., "Open_Palm", "Closed_Fist", "Thumb_Up", etc.) accompanied by a confidence score.

## Inference Pipeline
1. The user's webcam stream is accessed via `navigator.mediaDevices.getUserMedia`.
2. The video frames are processed asynchronously by the `GestureRecognizer.recognizeForVideo()` API.
3. The raw label output is mapped to ASL definitions in `src/lib/gestureClassifier.ts`.
4. Recognized signs are debounced (1.5s cooldown) to construct coherent sentences and prevent database spam.
