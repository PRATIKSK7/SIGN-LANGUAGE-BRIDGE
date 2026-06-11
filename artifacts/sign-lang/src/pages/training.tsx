import { useRef, useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useHandDetection } from "@/hooks/useHandDetection";
import {
  Camera, CameraOff, FlaskConical, Database, Download, Upload,
  Trash2, Plus, CheckCircle2, AlertTriangle, Info,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const TARGET_SAMPLES = 100;
const CAPTURE_INTERVAL_MS = 300;

interface LandmarkSample {
  landmarks: number[][];
  gesture: string | null;
  confidence: number;
  timestamp: number;
}

interface TrainingDataset {
  name: string;
  description: string;
  category: string;
  samples: LandmarkSample[];
  createdAt: string;
  updatedAt: string;
}

const STORAGE_PREFIX = "signbridge_dataset_";

function getDatasetKey(name: string) {
  return `${STORAGE_PREFIX}${name.toUpperCase().replace(/\s+/g, "_")}`;
}

function loadAllDatasets(): TrainingDataset[] {
  const datasets: TrainingDataset[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith(STORAGE_PREFIX)) {
      try {
        const raw = localStorage.getItem(key);
        if (raw) datasets.push(JSON.parse(raw) as TrainingDataset);
      } catch { /* skip corrupted */ }
    }
  }
  return datasets.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

function saveDataset(ds: TrainingDataset) {
  localStorage.setItem(getDatasetKey(ds.name), JSON.stringify(ds));
}

function deleteDataset(name: string) {
  localStorage.removeItem(getDatasetKey(name));
}

function exportDataset(ds: TrainingDataset) {
  const blob = new Blob([JSON.stringify(ds, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${ds.name.toUpperCase()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Training() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();
  const autoCapRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [signName, setSignName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("basic");
  const [samples, setSamples] = useState<LandmarkSample[]>([]);
  const [autoCapturing, setAutoCapturing] = useState(false);
  const [datasets, setDatasets] = useState<TrainingDataset[]>(() => loadAllDatasets());
  const [activeTab, setActiveTab] = useState("record");

  const { isDetecting, isInitializing, currentGesture, confidence, landmarks, fps, startDetection, stopDetection, error } =
    useHandDetection({ videoRef, canvasRef });

  const captureSample = useCallback(() => {
    if (landmarks.length === 0) return;
    setSamples((prev) => [
      ...prev,
      { landmarks, gesture: currentGesture, confidence, timestamp: Date.now() },
    ]);
  }, [landmarks, currentGesture, confidence]);

  const toggleAutoCapture = () => {
    if (autoCapturing) {
      if (autoCapRef.current) clearInterval(autoCapRef.current);
      setAutoCapturing(false);
    } else {
      setAutoCapturing(true);
      autoCapRef.current = setInterval(() => {
        captureSample();
      }, CAPTURE_INTERVAL_MS);
    }
  };

  useEffect(() => {
    return () => {
      if (autoCapRef.current) clearInterval(autoCapRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isDetecting && autoCapturing) {
      if (autoCapRef.current) clearInterval(autoCapRef.current);
      setAutoCapturing(false);
    }
  }, [isDetecting, autoCapturing]);

  const handleSave = () => {
    if (!signName.trim()) {
      toast({ title: "Enter a sign name first", variant: "destructive" });
      return;
    }
    if (samples.length < 20) {
      toast({ title: "Capture at least 20 samples", variant: "destructive" });
      return;
    }

    const now = new Date().toISOString();
    const existing = datasets.find((d) => d.name.toUpperCase() === signName.toUpperCase());
    const ds: TrainingDataset = {
      name: signName.toUpperCase(),
      description,
      category,
      samples,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    saveDataset(ds);
    setDatasets(loadAllDatasets());
    toast({ title: `Dataset "${ds.name}" saved`, description: `${samples.length} samples stored` });
    setSamples([]);
    setSignName("");
    setDescription("");
    setActiveTab("datasets");
  };

  const handleDeleteDataset = (name: string) => {
    deleteDataset(name);
    setDatasets(loadAllDatasets());
    toast({ title: `Dataset "${name}" deleted` });
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const ds = JSON.parse(ev.target?.result as string) as TrainingDataset;
        if (!ds.name || !Array.isArray(ds.samples)) throw new Error("Invalid format");
        ds.updatedAt = new Date().toISOString();
        saveDataset(ds);
        setDatasets(loadAllDatasets());
        toast({ title: `Imported "${ds.name}"`, description: `${ds.samples.length} samples` });
      } catch {
        toast({ title: "Import failed", description: "Invalid dataset file", variant: "destructive" });
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const progressPct = Math.min(100, Math.round((samples.length / TARGET_SAMPLES) * 100));
  const isReadyToSave = samples.length >= 20 && signName.trim();

  return (
    <Layout>
      <div className="p-6 max-w-5xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FlaskConical className="h-6 w-6 text-primary" />Training Center
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Capture hand landmark data to build custom sign datasets
          </p>
        </div>

        <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 mb-6 flex gap-3">
          <Info className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
          <p className="text-sm text-muted-foreground">
            The Training Center lets you capture landmark data for new signs. Datasets are stored locally in your browser
            and can be exported as JSON for use with custom TensorFlow.js models.
            Capture 100+ samples per sign for best results.
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="record" className="gap-2">
              <Plus className="h-4 w-4" />Record New Sign
            </TabsTrigger>
            <TabsTrigger value="datasets" className="gap-2">
              <Database className="h-4 w-4" />My Datasets ({datasets.length})
            </TabsTrigger>
          </TabsList>

          {/* ── RECORD TAB ── */}
          <TabsContent value="record">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr,340px] gap-4">

              {/* Camera */}
              <div className="flex flex-col gap-3">
                <div className="relative rounded-xl overflow-hidden border border-border bg-black aspect-video">
                  <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" playsInline muted />
                  <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

                  {!isDetecting && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/70">
                      <div className="text-center">
                        <Camera className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                        <p className="text-muted-foreground text-sm">Camera inactive</p>
                      </div>
                    </div>
                  )}

                  {isDetecting && (
                    <>
                      <div className="absolute top-3 left-3 flex items-center gap-2 px-2 py-1 rounded-md bg-black/60">
                        <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                        <span className="text-xs text-white font-mono">{fps} FPS</span>
                      </div>
                      {autoCapturing && (
                        <div className="absolute top-3 right-3 px-2 py-1 rounded-md bg-primary/80">
                          <span className="text-xs text-white font-mono">AUTO-CAPTURE</span>
                        </div>
                      )}
                      {landmarks.length > 0 && (
                        <div className="absolute bottom-3 left-3 px-2 py-1 rounded-md bg-black/60">
                          <span className="text-xs text-green-400 font-mono">Hand detected ✓</span>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {error && (
                  <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg p-3">
                    <AlertTriangle className="h-4 w-4 flex-shrink-0" />{error}
                  </div>
                )}

                <div className="flex gap-2">
                  <Button
                    onClick={async () => { if (isDetecting) stopDetection(); else await startDetection(); }}
                    disabled={isInitializing}
                    variant={isDetecting ? "destructive" : "outline"}
                    className="flex-1 gap-2"
                  >
                    {isInitializing ? (
                      <><div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />Loading…</>
                    ) : isDetecting ? (
                      <><CameraOff className="h-4 w-4" />Stop Camera</>
                    ) : (
                      <><Camera className="h-4 w-4" />Start Camera</>
                    )}
                  </Button>

                  <Button
                    onClick={captureSample}
                    disabled={!isDetecting || landmarks.length === 0}
                    variant="default"
                    className="gap-2"
                  >
                    <CheckCircle2 className="h-4 w-4" />Capture
                  </Button>

                  <Button
                    onClick={toggleAutoCapture}
                    disabled={!isDetecting}
                    variant={autoCapturing ? "destructive" : "secondary"}
                    className="gap-2"
                  >
                    {autoCapturing ? "Stop Auto" : "Auto"}
                  </Button>
                </div>

                {/* Progress */}
                <div className="rounded-xl border border-border bg-card p-4">
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-xs font-mono text-muted-foreground">SAMPLE PROGRESS</p>
                    <span className="text-sm font-bold text-primary">{samples.length}/{TARGET_SAMPLES}</span>
                  </div>
                  <Progress value={progressPct} className="h-3 mb-2" />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Min 20 to save · 100 recommended</span>
                    <span>{progressPct}%</span>
                  </div>
                  {samples.length > 0 && (
                    <Button
                      variant="ghost" size="sm"
                      className="mt-2 text-xs text-destructive w-full gap-1"
                      onClick={() => setSamples([])}
                    >
                      <Trash2 className="h-3 w-3" />Clear Samples
                    </Button>
                  )}
                </div>
              </div>

              {/* Right: Sign info form */}
              <div className="flex flex-col gap-4">
                <div className="rounded-xl border border-border bg-card p-5 space-y-4">
                  <p className="text-xs font-mono text-muted-foreground">SIGN INFORMATION</p>

                  <div className="space-y-1.5">
                    <Label className="text-xs">Sign Name *</Label>
                    <Input
                      placeholder="e.g. WATER"
                      value={signName}
                      onChange={(e) => setSignName(e.target.value.toUpperCase())}
                      className="uppercase font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs">Description</Label>
                    <Textarea
                      placeholder="Brief description of this sign…"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="resize-none h-20 text-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs">Category</Label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {["greeting", "emotion", "action", "object", "person", "basic"].map((c) => (
                          <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-card p-4 space-y-2">
                  <p className="text-xs font-mono text-muted-foreground">INSTRUCTIONS</p>
                  <ol className="space-y-2 text-sm text-muted-foreground">
                    {[
                      "Fill in the sign name and description above",
                      "Start the camera and position your hand",
                      "Perform the sign gesture clearly",
                      "Click Capture or use Auto-capture",
                      "Collect 100 samples for best accuracy",
                      "Click Save Dataset when done",
                    ].map((step, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-primary font-bold flex-shrink-0">{i + 1}.</span>
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>

                <Button
                  onClick={handleSave}
                  disabled={!isReadyToSave}
                  className="w-full gap-2"
                  size="lg"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Save Dataset ({samples.length} samples)
                </Button>
              </div>
            </div>
          </TabsContent>

          {/* ── DATASETS TAB ── */}
          <TabsContent value="datasets">
            <div className="flex justify-between items-center mb-4 flex-wrap gap-3">
              <p className="text-sm text-muted-foreground">{datasets.length} dataset{datasets.length !== 1 ? "s" : ""} stored locally</p>
              <label className="cursor-pointer">
                <Button variant="outline" size="sm" className="gap-2" asChild>
                  <span>
                    <Upload className="h-4 w-4" />Import JSON
                    <input type="file" accept=".json" className="hidden" onChange={handleImport} />
                  </span>
                </Button>
              </label>
            </div>

            {datasets.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <Database className="h-12 w-12 mx-auto mb-4 opacity-30" />
                <p className="font-medium mb-2">No datasets yet</p>
                <p className="text-sm mb-4">Record your first sign dataset to get started</p>
                <Button onClick={() => setActiveTab("record")} className="gap-2">
                  <Plus className="h-4 w-4" />Record New Sign
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {datasets.map((ds) => {
                  const sizeKB = Math.round(JSON.stringify(ds).length / 1024);
                  return (
                    <motion.div
                      key={ds.name}
                      layout
                      className="rounded-xl border border-border bg-card p-5"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold font-mono text-foreground">{ds.name}</h3>
                            <Badge variant="outline" className="text-xs capitalize">{ds.category}</Badge>
                          </div>
                          {ds.description && (
                            <p className="text-sm text-muted-foreground mb-2 truncate">{ds.description}</p>
                          )}
                          <div className="flex gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <CheckCircle2 className="h-3 w-3 text-green-400" />
                              {ds.samples.length} samples
                            </span>
                            <span>~{sizeKB} KB</span>
                            <span>Updated {new Date(ds.updatedAt).toLocaleDateString()}</span>
                          </div>
                        </div>

                        <div className="flex gap-2 flex-shrink-0">
                          <Button
                            variant="outline" size="sm"
                            className="gap-1 text-xs"
                            onClick={() => exportDataset(ds)}
                          >
                            <Download className="h-3 w-3" />Export
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="outline" size="sm" className="gap-1 text-xs text-destructive border-destructive/30 hover:bg-destructive/10">
                                <Trash2 className="h-3 w-3" />Delete
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Dataset</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will permanently delete the "{ds.name}" dataset with {ds.samples.length} samples. This cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  onClick={() => handleDeleteDataset(ds.name)}
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>

                      <div className="mt-3">
                        <div className="flex justify-between text-xs text-muted-foreground mb-1">
                          <span>Sample coverage</span>
                          <span>{Math.min(100, Math.round((ds.samples.length / TARGET_SAMPLES) * 100))}%</span>
                        </div>
                        <Progress
                          value={Math.min(100, Math.round((ds.samples.length / TARGET_SAMPLES) * 100))}
                          className="h-1.5"
                        />
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
