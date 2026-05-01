"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { API_URL } from "../../lib/api";
import { Button } from "../../components/Button";
import { Alert } from "../../components/Alert";
import { StatusBadge } from "../../components/StatusBadge";
import { InputField } from "../../components/InputField";
import { AudioPreview } from "../../components/AudioPreview";
import { RecorderCard } from "../../components/RecorderCard";

export default function RecordPage() {
  const router = useRouter();

  const [status, setStatus] = useState<"idle" | "recording" | "stopped">("idle");
  const [error, setError] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);

  const [title, setTitle] = useState("My recording");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveType, setSaveType] = useState<"success" | "error" | "info">("info");

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      router.push("/login");
    }
  }, [router]);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    };
  }, [audioUrl]);

  const start = async () => {
    setError("");
    setSaveMessage("");
    setSaveType("info");
    setAudioUrl("");
    setAudioBlob(null);
    chunksRef.current = [];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType });
        setAudioBlob(blob);

        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        setStatus("stopped");

        stream.getTracks().forEach((t) => t.stop());
      };

      recorder.start();
      setStatus("recording");
    } catch (err: any) {
      setError(err?.message || "Microphone permission denied or unavailable.");
      setStatus("idle");
    }
  };

  const stop = () => {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  };

  const download = () => {
    if (!audioUrl) return;
    const a = document.createElement("a");
    a.href = audioUrl;
    a.download = `${title || "recording"}.webm`;
    a.click();
  };

  const logout = async () => {
    const token = localStorage.getItem("token");

    try {
      await fetch(`${API_URL}/api/auth/logout`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        credentials: "include",
      });
    } catch {}

    localStorage.removeItem("token");
    router.push("/login");
  };

  const saveToBackend = async () => {
    setSaveMessage("");

    const token = localStorage.getItem("token");
    if (!token) {
      setSaveMessage("You are not logged in. Please login first.");
      setSaveType("error");
      return;
    }

    if (!audioBlob) {
      setSaveMessage("Record something first, then save.");
      setSaveType("info");
      return;
    }

    try {
      setSaving(true);

      const file = new File([audioBlob], `${title || "recording"}.webm`, {
        type: audioBlob.type || "audio/webm",
      });

      const form = new FormData();
      form.append("title", title || "My recording");
      form.append("audio", file);

      const res = await fetch(`${API_URL}/api/recordings`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        credentials: "include",
        body: form,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || "Failed to save recording");

      setSaveMessage(`Recording saved successfully! ID: ${data.id ?? "N/A"}`);
      setSaveType("success");
    } catch (err: any) {
      setSaveMessage(err.message || "Unable to save recording.");
      setSaveType("error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Header */}
      <header className="bg-white border-b border-border-primary">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-text-primary">Recording Studio</h1>
              <p className="text-text-secondary mt-1">Create and save audio recordings</p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="secondary" onClick={() => router.push("/dashboard")}>
                Dashboard
              </Button>
              <Button variant="secondary" onClick={logout}>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Alert */}
        {error && (
          <Alert type="error">
            {error}
          </Alert>
        )}

        {/* Recording Controls */}
        <RecorderCard className="mb-6">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-text-primary mb-4">Recording Controls</h2>

            <div className="flex items-center justify-center gap-4 mb-6">
              <Button
                onClick={start}
                disabled={status === "recording"}
                className="px-8"
              >
                {status === "recording" ? "Recording..." : "Start Recording"}
              </Button>

              <Button
                variant="secondary"
                onClick={stop}
                disabled={status !== "recording"}
                className="px-8"
              >
                Stop Recording
              </Button>
            </div>

            <div className="flex justify-center">
              <StatusBadge
                status={
                  status === "recording" ? "error" :
                  status === "stopped" ? "success" : "info"
                }
                size="lg"
              >
                {status === "idle" && "Ready to record"}
                {status === "recording" && "🔴 Recording in progress..."}
                {status === "stopped" && "Recording complete"}
              </StatusBadge>
            </div>
          </div>
        </RecorderCard>

        {/* Audio Preview */}
        <RecorderCard className="mb-6">
          <h2 className="text-xl font-semibold text-text-primary mb-4">Audio Preview</h2>

          {audioUrl ? (
            <div className="space-y-6">
              <AudioPreview src={audioUrl} title={title} />

              <div className="flex items-center justify-center gap-4">
                <Button variant="secondary" onClick={download}>
                  Download
                </Button>
              </div>

              <div className="border-t border-border-primary pt-6">
                <InputField
                  label="Recording Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter a title for your recording"
                  className="max-w-md"
                />

                <div className="mt-4 flex justify-center">
                  <Button
                    onClick={saveToBackend}
                    disabled={!audioBlob || saving}
                  >
                    {saving ? "Saving..." : "Save to Library"}
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🎙️</div>
              <h3 className="text-lg font-medium text-text-primary mb-2">No recording yet</h3>
              <p className="text-text-secondary">
                Start recording to see your audio preview here
              </p>
            </div>
          )}
        </RecorderCard>

        {/* Save Status */}
        {saveMessage && (
          <Alert
            type={saveType === "success" ? "success" : saveType === "error" ? "error" : "info"}
          >
            {saveMessage}
          </Alert>
        )}
      </div>
    </div>
  );
}