// Speech for every app (SDK level): natural voices + accurate recognition through the engine (ElevenLabs),
// falling back to the browser's Web Speech API when the server has no speech key. Called only from user gestures.

let current: HTMLAudioElement | null = null;
const audioCache = new Map<string, string>(); // text|lang -> blob URL

function browserSay(text: string, lang: string) {
  return new Promise<void>((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    const v = speechSynthesis.getVoices().find((x) => x.lang.startsWith(lang.slice(0, 2)));
    if (v) u.voice = v;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  });
}

export async function speak(text: string, lang = "es-ES"): Promise<void> {
  const k = `${lang}|${text}`;
  try {
    let url = audioCache.get(k);
    if (!url) {
      const r = await fetch("/api/speech/tts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, lang }) });
      if (!r.ok) throw new Error(`tts ${r.status}`);
      url = URL.createObjectURL(await r.blob());
      audioCache.set(k, url);
    }
    current?.pause();
    current = new Audio(url);
    await new Promise<void>((resolve, reject) => { current!.onended = () => resolve(); current!.onerror = () => reject(new Error("playback failed")); void current!.play().catch(reject); });
  } catch {
    await browserSay(text, lang);
  }
}

/** Record until the speaker goes quiet (or 6 s), then transcribe on the server. Falls back to Web Speech. */
export async function listen(lang = "es-ES"): Promise<{ transcript: string; confidence: number; alternatives: string[] }> {
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") return browserListen(lang);
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  try {
    const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((m) => MediaRecorder.isTypeSupported(m)) ?? "";
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    // Voice activity: stop ~1.2 s after speech ends (simple RMS threshold), max 6 s.
    const ctx = new AudioContext();
    const analyser = ctx.createAnalyser();
    ctx.createMediaStreamSource(stream).connect(analyser);
    const buf = new Float32Array(analyser.fftSize);
    let spoke = false, quietSince = 0;
    const started = performance.now();
    rec.start(250);
    await new Promise<void>((resolve) => {
      const tick = () => {
        analyser.getFloatTimeDomainData(buf);
        const rms = Math.sqrt(buf.reduce((s, v) => s + v * v, 0) / buf.length);
        const now = performance.now();
        if (rms > 0.03) { spoke = true; quietSince = 0; } else if (spoke && !quietSince) quietSince = now;
        if ((spoke && quietSince && now - quietSince > 1200) || now - started > 6000) resolve(); else requestAnimationFrame(tick);
      };
      tick();
    });
    await new Promise<void>((resolve) => { rec.onstop = () => resolve(); rec.stop(); });
    void ctx.close();
    const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
    const r = await fetch(`/api/speech/stt?lang=${encodeURIComponent(lang.slice(0, 2))}`, { method: "POST", headers: { "Content-Type": blob.type }, body: blob });
    if (r.status === 503) return browserListen(lang);
    const j = (await r.json()) as { transcript?: string; confidence?: number; error?: string };
    if (j.error) throw new Error(j.error);
    return { transcript: j.transcript ?? "", confidence: j.confidence ?? 0, alternatives: j.transcript ? [j.transcript] : [] };
  } finally {
    stream.getTracks().forEach((t) => t.stop());
  }
}

function browserListen(lang: string): Promise<{ transcript: string; confidence: number; alternatives: string[] }> {
  type SR = { lang: string; interimResults: boolean; maxAlternatives: number; start(): void; stop(): void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string; confidence: number }>> }) => void) | null; onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null };
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!Ctor) return Promise.reject(new Error("Speech recognition isn't available in this browser"));
  return new Promise((resolve, reject) => {
    const r = new Ctor();
    let done = false;
    r.lang = lang; r.interimResults = false; r.maxAlternatives = 3;
    r.onresult = (e) => { done = true; const alts = Array.from(e.results[0] ?? []); resolve({ transcript: alts[0]?.transcript ?? "", confidence: alts[0]?.confidence ?? 0, alternatives: alts.map((a) => a.transcript) }); };
    r.onerror = (e) => { if (!done) { done = true; reject(new Error(e.error)); } };
    r.onend = () => { if (!done) { done = true; reject(new Error("no-speech")); } };
    r.start();
    setTimeout(() => { try { r.stop(); } catch { /* stopped */ } }, 8000);
  });
}
