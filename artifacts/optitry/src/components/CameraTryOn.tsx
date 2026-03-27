import { useRef, useEffect, useState, useCallback } from "react";
import { Camera, Maximize2, Download, RefreshCcw, AlertCircle, X } from "lucide-react";
import { Product } from "@/data/products";

interface CameraTryOnProps {
  selectedProduct: Product | null;
  isActive: boolean;
  onActivate: () => void;
}

// Stable pinned MediaPipe version — newer versions have WASM breaking changes
const MP_VERSION = "0.4.1633559590";
const MP_BASE = `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@${MP_VERSION}`;

// Key landmark indices from MediaPipe Face Mesh 468-point model
const L_EYE   = 33;
const R_EYE   = 263;
const L_EYE_B = 130; // left eye border outer
const R_EYE_B = 359; // right eye border outer
const NOSE    = 1;
const L_CHEEK = 234;
const R_CHEEK = 454;

const SMOOTH = 0.15; // lerp factor — lower = smoother but laggier

export default function CameraTryOn({ selectedProduct, isActive, onActivate }: CameraTryOnProps) {
  const videoRef     = useRef<HTMLVideoElement>(null);
  const canvasRef    = useRef<HTMLCanvasElement>(null);
  const faceMeshRef  = useRef<any>(null);
  const rafRef       = useRef<number>(0);
  const streamRef    = useRef<MediaStream | null>(null);
  const smoothRef    = useRef<{ cx: number; cy: number; scale: number; angle: number } | null>(null);
  const landmarksRef = useRef<any[] | null>(null);
  const loadedRef    = useRef(false);

  const [status, setStatus]       = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [errorMsg, setErrorMsg]   = useState("");
  const [faceDetected, setFaceDetected] = useState(false);
  const [fullscreen, setFullscreen]     = useState(false);
  const [facingMode, setFacingMode]     = useState<"user" | "environment">("user");

  /* ─── helpers ─────────────────────────────────────────────────────────── */

  function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }

  function lm2px(lm: { x: number; y: number }, W: number, H: number, mirror: boolean) {
    return {
      x: mirror ? (1 - lm.x) * W : lm.x * W,
      y: lm.y * H,
    };
  }

  /* ─── drawing ──────────────────────────────────────────────────────────── */

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    const video  = videoRef.current;
    if (!canvas || !video || video.readyState < 2) {
      rafRef.current = requestAnimationFrame(drawFrame);
      return;
    }

    const W = video.videoWidth  || 640;
    const H = video.videoHeight || 480;
    canvas.width  = W;
    canvas.height = H;

    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, W, H);

    // Mirror-draw the video
    ctx.save();
    ctx.scale(-1, 1);
    ctx.drawImage(video, -W, 0, W, H);
    ctx.restore();

    const lms = landmarksRef.current;
    if (lms && lms.length > 0 && selectedProduct) {
      setFaceDetected(true);
      const face = lms[0];

      const le = lm2px(face[L_EYE],   W, H, true);
      const re = lm2px(face[R_EYE],   W, H, true);
      const lb = lm2px(face[L_EYE_B], W, H, true);
      const rb = lm2px(face[R_EYE_B], W, H, true);

      // Use outer eye-corners for a wider, more stable distance measure
      const eyeDist   = Math.hypot(rb.x - lb.x, rb.y - lb.y);
      const angle     = Math.atan2(re.y - le.y, re.x - le.x);
      const cx        = (le.x + re.x) / 2;
      // Raise glasses slightly above eye midpoint
      const cy        = (le.y + re.y) / 2 - eyeDist * 0.08;
      const scale     = eyeDist / (W * 0.28);

      // Clamp scale so glasses don't explode if face is very close/far
      const scaleC = Math.max(0.3, Math.min(2.5, scale));

      if (!smoothRef.current) {
        smoothRef.current = { cx, cy, scale: scaleC, angle };
      } else {
        smoothRef.current.cx    = lerp(smoothRef.current.cx,    cx,     SMOOTH);
        smoothRef.current.cy    = lerp(smoothRef.current.cy,    cy,     SMOOTH);
        smoothRef.current.scale = lerp(smoothRef.current.scale, scaleC, SMOOTH);
        smoothRef.current.angle = lerp(smoothRef.current.angle, angle,  SMOOTH * 0.6);
      }

      const s    = smoothRef.current;
      const gW   = W * selectedProduct.frameWidth  * s.scale;
      const gH   = gW * selectedProduct.frameHeight;

      ctx.save();
      ctx.translate(s.cx, s.cy);
      ctx.rotate(s.angle);
      drawGlasses(ctx, gW, gH, selectedProduct.overlayColor, selectedProduct.category);
      ctx.restore();
    } else {
      setFaceDetected(false);
      smoothRef.current = null;
    }

    rafRef.current = requestAnimationFrame(drawFrame);
  }, [selectedProduct]);

  /* ─── glasses renderer ─────────────────────────────────────────────────── */

  function drawGlasses(
    ctx: CanvasRenderingContext2D,
    gW: number, gH: number,
    color: string, category: string
  ) {
    const sw   = Math.max(3, gW * 0.028);
    const lW   = gW * 0.41;
    const lH   = gH;
    const gap  = gW * 0.07;
    const offX = lW / 2 + gap / 2;
    const isRound = category === "round";
    const isSport = category === "sporty";
    const transparent = color.startsWith("rgba");

    ctx.strokeStyle = color;
    ctx.lineWidth   = sw;
    ctx.lineCap     = "round";
    ctx.lineJoin    = "round";

    // Left lens
    ctx.beginPath();
    if (isRound) {
      ctx.arc(-offX, 0, Math.min(lW, lH) * 0.5, 0, Math.PI * 2);
    } else {
      rRect(ctx, -offX - lW / 2, -lH / 2, lW, isSport ? lH * 1.1 : lH, isSport ? lH * 0.28 : lH * 0.18);
    }
    ctx.stroke();
    if (transparent) { ctx.fillStyle = color; ctx.fill(); }

    // Right lens
    ctx.beginPath();
    if (isRound) {
      ctx.arc(offX, 0, Math.min(lW, lH) * 0.5, 0, Math.PI * 2);
    } else {
      rRect(ctx, offX - lW / 2, -lH / 2, lW, isSport ? lH * 1.1 : lH, isSport ? lH * 0.28 : lH * 0.18);
    }
    ctx.stroke();
    if (transparent) { ctx.fill(); }

    // Bridge
    ctx.beginPath();
    ctx.moveTo(-gap / 2, -lH * 0.08);
    ctx.bezierCurveTo(-gap / 4, -lH * 0.28, gap / 4, -lH * 0.28, gap / 2, -lH * 0.08);
    ctx.stroke();

    // Temple arms
    const armEnd = offX + lW / 2;
    ctx.lineWidth = sw * 0.85;
    [[- armEnd, -armEnd - gW * 0.36], [armEnd, armEnd + gW * 0.36]].forEach(([sx, ex]) => {
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(ex, lH * 0.14);
      ctx.stroke();
    });

    // Subtle nose pads
    ctx.lineWidth = sw * 0.55;
    const padX = gap * 0.75;
    const padY = lH * 0.22;
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.moveTo(side * padX, padY - 3);
      ctx.lineTo(side * padX + side * 3, padY + 4);
      ctx.stroke();
    });
  }

  function rRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
    const cr = Math.min(r, w / 2, h / 2);
    ctx.moveTo(x + cr, y);
    ctx.lineTo(x + w - cr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + cr);
    ctx.lineTo(x + w, y + h - cr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - cr, y + h);
    ctx.lineTo(x + cr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - cr);
    ctx.lineTo(x, y + cr);
    ctx.quadraticCurveTo(x, y, x + cr, y);
    ctx.closePath();
  }

  /* ─── MediaPipe loader ─────────────────────────────────────────────────── */

  function loadScript(src: string): Promise<void> {
    return new Promise((res, rej) => {
      if (document.querySelector(`script[src="${src}"]`)) { res(); return; }
      const s = document.createElement("script");
      s.src = src; s.crossOrigin = "anonymous";
      s.onload = () => res();
      s.onerror = () => rej(new Error(`Script load failed: ${src}`));
      document.head.appendChild(s);
    });
  }

  async function initFaceMesh() {
    if (faceMeshRef.current) return faceMeshRef.current;

    await loadScript(`${MP_BASE}/face_mesh.js`);

    const fm = new (window as any).FaceMesh({
      locateFile: (f: string) => `${MP_BASE}/${f}`,
    });
    fm.setOptions({
      maxNumFaces: 1,
      refineLandmarks: true,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });
    fm.onResults((res: any) => {
      landmarksRef.current = res.multiFaceLandmarks?.length
        ? res.multiFaceLandmarks
        : null;
    });
    await fm.initialize();
    faceMeshRef.current = fm;
    return fm;
  }

  /* ─── send frames to MediaPipe (separate loop, 15 fps max) ────────────── */

  const mpSendInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  function startMpLoop() {
    if (mpSendInterval.current) return;
    mpSendInterval.current = setInterval(async () => {
      const video = videoRef.current;
      const fm    = faceMeshRef.current;
      if (video && fm && video.readyState >= 2) {
        try { await fm.send({ image: video }); } catch (_) { /* ignore */ }
      }
    }, 66); // ~15 fps is enough for tracking, keeps CPU reasonable
  }

  function stopMpLoop() {
    if (mpSendInterval.current) {
      clearInterval(mpSendInterval.current);
      mpSendInterval.current = null;
    }
  }

  /* ─── camera lifecycle ─────────────────────────────────────────────────── */

  const startCamera = useCallback(async () => {
    setStatus("loading");
    setErrorMsg("");
    smoothRef.current  = null;
    landmarksRef.current = null;

    try {
      // Get webcam stream
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      // Load and init FaceMesh (cached after first load)
      if (!loadedRef.current) {
        await initFaceMesh();
        loadedRef.current = true;
      }

      // Start loops
      startMpLoop();
      rafRef.current = requestAnimationFrame(drawFrame);
      setStatus("ready");
    } catch (err: any) {
      const msg =
        err?.name === "NotAllowedError"
          ? "Camera permission denied. Please allow camera access and try again."
          : err?.name === "NotFoundError"
          ? "No camera found. Please connect a camera and try again."
          : err?.message || "Could not start camera.";
      setErrorMsg(msg);
      setStatus("error");
      console.error("Camera error:", err);
    }
  }, [facingMode, drawFrame]);

  const stopCamera = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    stopMpLoop();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    landmarksRef.current  = null;
    smoothRef.current     = null;
    setFaceDetected(false);

    // Clear canvas
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, []);

  /* ─── effects ──────────────────────────────────────────────────────────── */

  useEffect(() => {
    if (isActive) {
      startCamera();
    } else {
      stopCamera();
      setStatus("idle");
    }
    return () => { stopCamera(); };
  }, [isActive]);

  // Restart when facing mode toggles
  useEffect(() => {
    if (status === "ready") {
      stopCamera();
      startCamera();
    }
  }, [facingMode]);

  /* ─── snapshot ─────────────────────────────────────────────────────────── */

  function handleSnapshot() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `optitry-${selectedProduct?.name || "snapshot"}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  /* ─── render ───────────────────────────────────────────────────────────── */

  return (
    <div className={`relative bg-gray-950 overflow-hidden rounded-2xl ${fullscreen ? "fixed inset-3 z-50 rounded-none" : ""}`}>
      {/* Canvas handles both video + overlay drawing */}
      <div className="relative aspect-[4/3] bg-gray-900 overflow-hidden">
        {/* Hidden video source — canvas draws from this */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 w-full h-full object-cover opacity-0 pointer-events-none"
        />

        {/* Canvas: renders mirrored video + glasses overlay */}
        <canvas
          ref={canvasRef}
          className="w-full h-full object-cover"
          style={{ display: status === "ready" ? "block" : "none" }}
        />

        {/* ── idle placeholder ── */}
        {status === "idle" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-950 text-white">
            <div className="w-20 h-20 rounded-full border-2 border-gray-700 flex items-center justify-center mb-5">
              <Camera className="w-9 h-9 text-gray-500" />
            </div>
            <p className="text-gray-400 text-sm text-center px-6 mb-6 max-w-xs">
              Activate your camera to try on glasses live with AI face tracking
            </p>
            <button
              onClick={onActivate}
              className="bg-white text-black px-8 py-3 text-sm font-semibold tracking-widest uppercase hover:bg-gray-100 transition-colors rounded-lg"
            >
              Start Try-On
            </button>
          </div>
        )}

        {/* ── loading ── */}
        {status === "loading" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-950/95 text-white">
            <div className="w-12 h-12 border-2 border-white border-t-transparent rounded-full animate-spin mb-5" />
            <p className="text-sm text-gray-300 text-center px-4">
              Starting camera &amp; loading face tracking…
            </p>
            <p className="text-xs text-gray-500 mt-2 text-center px-4">
              Allow camera access when prompted
            </p>
          </div>
        )}

        {/* ── error ── */}
        {status === "error" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-950/95 text-white p-6">
            <AlertCircle className="w-10 h-10 text-red-400 mb-4" />
            <p className="text-sm text-center text-gray-300 mb-5 max-w-xs">{errorMsg}</p>
            <button
              onClick={startCamera}
              className="bg-white text-black px-6 py-2.5 text-xs font-semibold tracking-wider uppercase hover:bg-gray-100 rounded-lg"
            >
              Try Again
            </button>
          </div>
        )}

        {/* ── face detection status badge ── */}
        {status === "ready" && (
          <div className={`absolute top-3 left-3 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium backdrop-blur-sm ${
            faceDetected
              ? "bg-green-500/25 text-green-300 border border-green-500/30"
              : "bg-amber-500/25 text-amber-300 border border-amber-500/30"
          }`}>
            <div className={`w-2 h-2 rounded-full flex-shrink-0 ${faceDetected ? "bg-green-400 animate-pulse" : "bg-amber-400"}`} />
            {faceDetected ? "Face Detected" : "Face not detected — look at the camera"}
          </div>
        )}

        {/* ── active product label ── */}
        {status === "ready" && selectedProduct && (
          <div className="absolute bottom-3 left-3 bg-black/65 backdrop-blur-sm text-white px-3 py-2 rounded-xl">
            <p className="text-[10px] text-gray-400 uppercase tracking-widest">Trying on</p>
            <p className="text-sm font-semibold">{selectedProduct.name}</p>
          </div>
        )}

        {/* ── controls ── */}
        {status === "ready" && (
          <div className="absolute top-3 right-3 flex flex-col gap-2">
            <button onClick={() => setFullscreen(!fullscreen)} title="Fullscreen"
              className="w-9 h-9 bg-black/60 backdrop-blur-sm text-white rounded-full flex items-center justify-center hover:bg-black/80 transition-colors">
              {fullscreen ? <X className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button onClick={() => setFacingMode(f => f === "user" ? "environment" : "user")} title="Flip camera"
              className="w-9 h-9 bg-black/60 backdrop-blur-sm text-white rounded-full flex items-center justify-center hover:bg-black/80 transition-colors">
              <RefreshCcw className="w-4 h-4" />
            </button>
            <button onClick={handleSnapshot} title="Save snapshot"
              className="w-9 h-9 bg-black/60 backdrop-blur-sm text-white rounded-full flex items-center justify-center hover:bg-black/80 transition-colors">
              <Download className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ── no product selected hint ── */}
        {status === "ready" && !selectedProduct && (
          <div className="absolute bottom-3 right-3 bg-black/65 backdrop-blur-sm text-white px-3 py-2 rounded-xl text-xs text-center max-w-[160px]">
            Select a frame below to try it on
          </div>
        )}
      </div>
    </div>
  );
}
