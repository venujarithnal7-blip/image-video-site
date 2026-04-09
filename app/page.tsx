"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export default function HomePage() {
  const [file, setFile] = useState<File | null>(null);
  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isRenderingVideo, setIsRenderingVideo] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const previewUrl = useMemo(() => {
    if (!file) return null;
    return URL.createObjectURL(file);
  }, [file]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!file) {
      alert("Please upload an image first");
      return;
    }

    setLoading(true);
    setResult(null);

    setTimeout(() => {
      setLoading(false);
      setIsAnimating(true);
      setResult({
        success: true,
        message: "Fake AI animation started",
        style: prompt || "default",
      });
    }, 1200);
  }

  async function downloadAnimatedVideo() {
    if (!previewUrl || !canvasRef.current) {
      alert("Please upload an image first");
      return;
    }

    setIsRenderingVideo(true);
    setResult({
      success: true,
      message: "Rendering downloadable video...",
    });

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    if (!ctx) {
      alert("Canvas is not supported in this browser");
      setIsRenderingVideo(false);
      return;
    }

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = previewUrl;

    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Failed to load image"));
    });

    canvas.width = 720;
    canvas.height = 1280;

    const stream = canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, {
      mimeType: "video/webm;codecs=vp9",
    });

    const chunks: Blob[] = [];

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };

    const finished = new Promise<Blob>((resolve) => {
      recorder.onstop = () => {
        resolve(new Blob(chunks, { type: "video/webm" }));
      };
    });

    recorder.start();

    const durationMs = 6000;
    const fps = 30;
    const totalFrames = Math.floor((durationMs / 1000) * fps);

    for (let frame = 0; frame < totalFrames; frame++) {
      const t = frame / totalFrames;

      const scale =
        1.05 +
        0.08 * Math.sin(t * Math.PI * 2) +
        0.04 * Math.sin(t * Math.PI * 4);

      const offsetX = Math.sin(t * Math.PI * 2) * 18;
      const offsetY = Math.cos(t * Math.PI * 2) * 24;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const imgAspect = img.width / img.height;
      const canvasAspect = canvas.width / canvas.height;

      let drawWidth = canvas.width;
      let drawHeight = canvas.height;

      if (imgAspect > canvasAspect) {
        drawHeight = canvas.height * scale;
        drawWidth = drawHeight * imgAspect;
      } else {
        drawWidth = canvas.width * scale;
        drawHeight = drawWidth / imgAspect;
      }

      const x = (canvas.width - drawWidth) / 2 + offsetX;
      const y = (canvas.height - drawHeight) / 2 + offsetY;

      ctx.drawImage(img, x, y, drawWidth, drawHeight);

      await new Promise((resolve) => setTimeout(resolve, 1000 / fps));
    }

    recorder.stop();

    const blob = await finished;
    const downloadUrl = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = "animated-video.webm";
    link.click();

    URL.revokeObjectURL(downloadUrl);

    setIsRenderingVideo(false);
    setResult({
      success: true,
      message: "Animated video downloaded successfully",
      format: "webm",
    });
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-bold md:text-6xl">
            Free AI Image to Video Generator
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-slate-300">
            Turn any image into a cinematic animated video in seconds.
            No login. 100% free.
          </p>

          <p className="mt-2 text-sm text-slate-400">
            ⚡ Instant results • 🎬 Reels ready • 🚀 Downloadable video
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur">
            <h2 className="mb-6 text-2xl font-semibold">Create</h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Upload image
                </label>

                <label className="flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/20 bg-slate-900/60 p-6 text-center transition hover:border-white/40">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      setFile(e.target.files?.[0] || null);
                      setIsAnimating(false);
                      setResult(null);
                    }}
                  />

                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="max-h-[180px] rounded-2xl object-contain"
                    />
                  ) : (
                    <>
                      <div className="mb-3 text-lg font-semibold">Click to upload</div>
                      <p className="text-sm text-slate-400">PNG, JPG, JPEG</p>
                    </>
                  )}
                </label>

                {file && (
                  <p className="mt-2 text-sm text-slate-400">
                    Selected: {file.name}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">Style</label>
                <select
                  className="w-full rounded-xl bg-slate-800 p-3 text-white outline-none"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                >
                  <option value="">Choose a style</option>
                  <option value="cinematic slow zoom with soft lighting">
                    Cinematic 🎬
                  </option>
                  <option value="dark horror movement with dramatic shadows">
                    Horror 😱
                  </option>
                  <option value="smooth gentle motion with warm lighting">
                    Smooth ✨
                  </option>
                  <option value="fast dynamic motion like action scene">
                    Action 🔥
                  </option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Prompt
                </label>
                <textarea
                  placeholder="Example: Make the subject gently move with cinematic camera motion and soft lighting."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  rows={6}
                  className="w-full rounded-2xl border border-white/10 bg-slate-900/70 p-4 text-white outline-none transition placeholder:text-slate-500 focus:border-white/30"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-2xl bg-white px-5 py-4 font-semibold text-slate-900 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Generating..." : "Generate Fake Video"}
              </button>

              {isAnimating && (
                <>
                  <button
                    type="button"
                    onClick={() => setIsAnimating(false)}
                    className="w-full rounded-2xl border border-white/20 bg-transparent px-5 py-4 font-semibold text-white transition hover:bg-white/10"
                  >
                    Stop Animation
                  </button>

                  <button
                    type="button"
                    onClick={downloadAnimatedVideo}
                    disabled={isRenderingVideo}
                    className="w-full rounded-2xl bg-emerald-500 px-5 py-4 font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isRenderingVideo ? "Rendering Video..." : "Download Animated Video"}
                  </button>
                </>
              )}
            </form>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur">
            <h2 className="mb-6 text-2xl font-semibold">Preview</h2>

            <div className="flex min-h-[420px] items-center justify-center rounded-2xl border border-white/10 bg-slate-900/70 p-4">
              {!previewUrl && (
                <p className="text-slate-400">
                  Your uploaded image preview will appear here
                </p>
              )}

              {previewUrl && (
                <div className="w-full max-w-[320px] overflow-hidden rounded-[32px] border border-white/10 bg-black shadow-2xl">
                  <div className="relative aspect-[9/16] overflow-hidden">
                    <img
                      src={previewUrl}
                      alt="Animated preview"
                      className={`h-full w-full object-cover ${
                        isAnimating ? "animate-fake-video" : ""
                      }`}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="mt-5 rounded-2xl border border-white/10 bg-slate-900/70 p-4">
              <p className="mb-2 text-sm font-medium text-slate-300">Response</p>

              {result ? (
                <pre className="overflow-auto whitespace-pre-wrap text-sm text-slate-200">
                  {JSON.stringify(result, null, 2)}
                </pre>
              ) : (
                <p className="text-sm text-slate-500">
                  The result will appear here.
                </p>
              )}
            </div>
          </div>
        </div>

        <canvas ref={canvasRef} className="hidden" />
      </div>
    </main>
  );
}