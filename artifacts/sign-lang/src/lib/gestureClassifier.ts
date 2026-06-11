const GESTURE_MAP: Record<string, string> = {
  Thumb_Up: "Good",
  Thumb_Down: "Bad",
  Open_Palm: "Hello",
  Victory: "Peace",
  Closed_Fist: "Stop",
  ILoveYou: "I Love You",
  Pointing_Up: "Point",
  None: "None",
};

export function classifyGesture(rawGesture: string): string {
  if (GESTURE_MAP[rawGesture]) return GESTURE_MAP[rawGesture];
  return rawGesture.replace(/_/g, " ");
}
