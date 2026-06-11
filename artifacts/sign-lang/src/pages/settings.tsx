import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  useGetSettings,
  useUpdateSettings,
  getGetSettingsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormDescription } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Settings } from "lucide-react";

const schema = z.object({
  language: z.string(),
  voiceSpeed: z.number().min(0.5).max(2),
  darkMode: z.boolean(),
  showLandmarks: z.boolean(),
  showConfidence: z.boolean(),
  autoSpeak: z.boolean(),
});
type FormValues = z.infer<typeof schema>;

const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "es", label: "Spanish" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
  { value: "ja", label: "Japanese" },
  { value: "zh", label: "Chinese" },
];

export default function SettingsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: settings, isLoading } = useGetSettings({
    query: { queryKey: getGetSettingsQueryKey() },
  });
  const updateMutation = useUpdateSettings();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      language: "en",
      voiceSpeed: 1.0,
      darkMode: true,
      showLandmarks: true,
      showConfidence: true,
      autoSpeak: false,
    },
  });

  useEffect(() => {
    if (settings) {
      form.reset({
        language: settings.language,
        voiceSpeed: settings.voiceSpeed,
        darkMode: settings.darkMode,
        showLandmarks: settings.showLandmarks,
        showConfidence: settings.showConfidence,
        autoSpeak: settings.autoSpeak,
      });
    }
  }, [settings, form]);

  const onSubmit = (values: FormValues) => {
    updateMutation.mutate(
      { data: values },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
          toast({ title: "Settings saved" });
        },
        onError: () => toast({ title: "Failed to save settings", variant: "destructive" }),
      }
    );
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="p-8 max-w-xl space-y-4">
          <Skeleton className="h-8 w-40" />
          {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-8 max-w-xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Settings className="h-6 w-6 text-primary" />
            Settings
          </h1>
          <p className="text-muted-foreground mt-1">Customize your detection preferences</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

              <FormField
                control={form.control}
                name="language"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Output Language</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger data-testid="select-language">
                          <SelectValue placeholder="Select language" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {LANGUAGES.map((l) => (
                          <SelectItem key={l.value} value={l.value}>
                            {l.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="voiceSpeed"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex justify-between">
                      <FormLabel>Voice Speed</FormLabel>
                      <span className="text-sm font-mono text-primary">{field.value.toFixed(1)}x</span>
                    </div>
                    <FormControl>
                      <Slider
                        min={0.5}
                        max={2}
                        step={0.1}
                        value={[field.value]}
                        onValueChange={([v]) => field.onChange(v)}
                        data-testid="slider-voice-speed"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <div className="border-t border-border pt-4 space-y-4">
                {(["autoSpeak", "showLandmarks", "showConfidence", "darkMode"] as const).map((name) => {
                  const labels: Record<string, { label: string; description: string }> = {
                    autoSpeak: { label: "Auto Speak", description: "Automatically speak each detected gesture" },
                    showLandmarks: { label: "Show Landmarks", description: "Display hand skeleton overlay on webcam feed" },
                    showConfidence: { label: "Show Confidence", description: "Show confidence score during detection" },
                    darkMode: { label: "Dark Mode", description: "Use dark color scheme (requires page refresh)" },
                  };
                  return (
                    <FormField
                      key={name}
                      control={form.control}
                      name={name}
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between">
                          <div>
                            <FormLabel>{labels[name].label}</FormLabel>
                            <FormDescription className="text-xs">{labels[name].description}</FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid={`switch-${name}`}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  );
                })}
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={updateMutation.isPending}
                data-testid="button-save-settings"
              >
                {updateMutation.isPending ? "Saving..." : "Save Settings"}
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </Layout>
  );
}
