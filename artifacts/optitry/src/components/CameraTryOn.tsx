import { useRef, useEffect, useState, useCallback } from "react";
import { Camera, CameraOff, Maximize2, Download, RefreshCcw, AlertCircle } from "lucide-react";
import { Product } from "@/data/products";

interface CameraTryOnProps {
  selectedProduct: Product | null;
  isActive: boolean;
  onActivate: () => void;
}

interface FaceLandmark {
  x: number;
  y: number;
  z: number;
}

// Key MediaPipe face mesh landmark indices
const LEFT_EYE_IDX = 33;
const RIGHT_EYE_IDX = 263;
const NOSE_TIP_IDX = 1;
const LEFT_CHEEK_IDX = 234;
const RIGHT_CHEEK_IDX = 454;

export default function CameraTryOn({ selectedProduct, isActive, onActivate }: CameraTryOnProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const faceMeshRef = useRef<any>(null);
  const cameraRef = useRef<any>(null);
  const animFrameRef = useRef<number>(0);
  const landmarksRef = useRef<FaceLandmark[][] | null>(null);
  const smoothedRef = useRef<{ cx: number; cy: number; scale: number; angle: number } | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [faceDetected, setFaceDetected] = useState(false);
  const [mediapipeLoaded, setMediapipeLoaded] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");

  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const SMOOTH = 0.18;

  const drawGlassesOnCanvas = useCallback(() => {
    const canvas = overlayCanvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const landmarks = landmarksRef.current;
    if (!landmarks || landmarks.length === 0 || !selectedProduct) {
      setFaceDetected(false);
      return;
    }

    setFaceDetected(true);
    const lm = landmarks[0];
    const W = canvas.width;
    const H = canvas.height;

    const leftEye = lm[LEFT_EYE_IDX];
    const rightEye = lm[RIGHT_EYE_IDX];
    const noseTip = lm[NOSE_TIP_IDX];
    const leftCheek = lm[LEFT_CHEEK_IDX];
    const rightCheek = lm[RIGHT_CHEEK_IDX];

    if (!leftEye || !rightEye) return;

    // Pixel coords (mirror for front camera)
    const lx = W - leftEye.x * W;
    const ly = leftEye.y * H;
    const rx = W - rightEye.x * W;
    const ry = rightEye.y * H;
    const noseX = W - noseTip.x * W;
    const noseY = noseTip.y * H;

    // Head width for extra scaling reference
    const lcx = W - leftCheek.x * W;
    const rcx = W - rightCheek.x * W;
    const headWidth = Math.abs(lcx - rcx);

    const eyeDist = Math.sqrt((rx - lx) ** 2 + (ry - ly) ** 2);
    const angle = Math.atan2(ry - ly, rx - lx);
    const cx = (lx + rx) / 2;
    const cy = (ly + ry) / 2 - eyeDist * 0.05;
    const scale = eyeDist / (W * 0.24);

    // Smooth
    if (!smoothedRef.current) {
      smoothedRef.current = { cx, cy, scale, angle };
    } else {
      smoothedRef.current.cx = lerp(smoothedRef.current.cx, cx, SMOOTH);
      smoothedRef.current.cy = lerp(smoothedRef.current.cy, cy, SMOOTH);
      smoothedRef.current.scale = lerp(smoothedRef.current.scale, scale, SMOOTH);
      smoothedRef.current.angle = lerp(smoothedRef.current.angle, angle, SMOOTH * 0.5);
    }

    const s = smoothedRef.current;
    const glassW = W * selectedProduct.frameWidth * s.scale;
    const glassH = glassW * selectedProduct.frameHeight * 0.85;

    ctx.save();
    ctx.translate(s.cx, s.cy);
    ctx.rotate(s.angle);

    const frameColor = selectedProduct.overlayColor;
    const isTransparent = frameColor.includes("rgba");

    // Draw glasses frame
    drawGlassesFrame(ctx, glassW, glassH, frameColor, isTransparent, selectedProduct.category);

    ctx.restore();
  }, [selectedProduct]);

  function drawGlassesFrame(
    ctx: CanvasRenderingContext2D,
    gW: number,
    gH: number,
    color: string,
    isTransparent: boolean,
    category: string
  ) {
    const strokeW = Math.max(2.5, gW * 0.025);
    const lensW = gW * 0.42;
    const lensH = gH;
    const gap = gW * 0.06;
    const lensOffsetX = lensW / 2 + gap / 2;

    ctx.strokeStyle = color;
    ctx.lineWidth = strokeW;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (isTransparent) {
      ctx.fillStyle = color;
    } else {
      ctx.fillStyle = "transparent";
    }

    const isRound = category === "round";
    const isSport = category === "sporty";

    // Left lens
    ctx.beginPath();
    if (isRound) {
      const r = Math.min(lensW, lensH) * 0.5;
      ctx.arc(-lensOffsetX, 0, r, 0, Math.PI * 2);
    } else if (isSport) {
      roundedRect(ctx, -lensOffsetX - lensW / 2, -lensH / 2, lensW, lensH * 1.1, lensH * 0.25);
    } else {
      roundedRect(ctx, -lensOffsetX - lensW / 2, -lensH / 2, lensW, lensH, lensH * 0.15);
    }
    ctx.stroke();
    if (isTransparent) ctx.fill();

    // Right lens
    ctx.beginPath();
    if (isRound) {
      const r = Math.min(lensW, lensH) * 0.5;
      ctx.arc(lensOffsetX, 0, r, 0, Math.PI * 2);
    } else if (isSport) {
      roundedRect(ctx, lensOffsetX - lensW / 2, -lensH / 2, lensW, lensH * 1.1, lensH * 0.25);
    } else {
      roundedRect(ctx, lensOffsetX - lensW / 2, -lensH / 2, lensW, lensH, lensH * 0.15);
    }
    ctx.stroke();
    if (isTransparent) ctx.fill();

    // Bridge
    ctx.beginPath();
    ctx.moveTo(-gap / 2, -lensH * 0.1);
    ctx.bezierCurveTo(-gap / 4, -lensH * 0.3, gap / 4, -lensH * 0.3, gap / 2, -lensH * 0.1);
    ctx.stroke();

    // Temple arms (left and right)
    const armLen = gW * 0.38;
    const armOffsetX = lensOffsetX + lensW / 2;

    // Left temple
    ctx.beginPath();
    ctx.moveTo(-armOffsetX, 0);
    ctx.lineTo(-armOffsetX - armLen, lensH * 0.15);
    ctx.stroke();

    // Right temple
    ctx.beginPath();
    ctx.moveTo(armOffsetX, 0);
    ctx.lineTo(armOffsetX + armLen, lensH * 0.15);
    ctx.stroke();

    // Nose pads (subtle)
    ctx.lineWidth = strokeW * 0.6;
    const padY = lensH * 0.25;
    const padX = gap * 0.8;
    ctx.beginPath();
    ctx.moveTo(-padX, padY - 4);
    ctx.lineTo(-padX - 3, padY + 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(padX, padY - 4);
    ctx.lineTo(padX + 3, padY + 4);
    ctx.stroke();
  }

  function roundedRect(
    ctx: CanvasRenderingContext2D,
    x: number, y: number, w: number, h: number, r: number
  ) {
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  const startCamera = useCallback(async () => {
    if (!videoRef.current) return;
    setLoading(true);
    setError(null);
    smoothedRef.current = null;

    try {
      // Stop existing streams
      const stream = videoRef.current.srcObject as MediaStream | null;
      if (stream) stream.getTracks().forEach(t => t.stop());
      if (cameraRef.current) {
        cameraRef.current.stop?.();
        cameraRef.current = null;
      }

      // Load MediaPipe dynamically
      if (!mediapipeLoaded) {
        await Promise.all([
          new Promise<void>((res, rej) => {
            const s = document.createElement("script");
            s.src = "https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh.js";
            s.crossOrigin = "anonymous";
            s.onload = () => res();
            s.onerror = () => rej(new Error("Failed to load FaceMesh"));
            document.head.appendChild(s);
          }),
          new Promise<void>((res, rej) => {
            const s = document.createElement("script");
            s.src = "https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js";
            s.crossOrigin = "anonymous";
            s.onload = () => res();
            s.onerror = () => rej(new Error("Failed to load Camera utils"));
            document.head.appendChild(s);
          }),
        ]);
        setMediapipeLoaded(true);
      }

      const faceMesh = new (window as any).FaceMesh({
        locateFile: (f: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${f}`,
      });
      faceMesh.setOptions({
        maxNumFaces: 1,
        refineLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
      faceMesh.onResults((results: any) => {
        landmarksRef.current = results.multiFaceLandmarks || null;
        drawGlassesOnCanvas();
      });
      faceMeshRef.current = faceMesh;

      const cam = new (window as any).Camera(videoRef.current, {
        onFrame: async () => {
          if (faceMeshRef.current && videoRef.current) {
            await faceMeshRef.current.send({ image: videoRef.current });
          }
        },
        width: 640,
        height: 480,
        facingMode,
      });
      cameraRef.current = cam;
      await cam.start();
      setLoading(false);
    } catch (err: any) {
      console.error("Camera error:", err);
      setError(err.message || "Failed to start camera");
      setLoading(false);
    }
  }, [mediapipeLoaded, facingMode, drawGlassesOnCanvas]);

  useEffect(() => {
    if (isActive) {
      startCamera();
    } else {
      // Cleanup
      if (cameraRef.current) {
        cameraRef.current.stop?.();
        cameraRef.current = null;
      }
      if (videoRef.current) {
        const stream = videoRef.current.srcObject as MediaStream | null;
        if (stream) stream.getTracks().forEach(t => t.stop());
        videoRef.current.srcObject = null;
      }
      landmarksRef.current = null;
      smoothedRef.current = null;
      setFaceDetected(false);
    }
  }, [isActive]);

  useEffect(() => {
    if (isActive && mediapipeLoaded) {
      drawGlassesOnCanvas();
    }
  }, [selectedProduct, isActive, mediapipeLoaded, drawGlassesOnCanvas]);

  const handleSnapshot = () => {
    const video = videoRef.current;
    const overlay = overlayCanvasRef.current;
    if (!video || !overlay) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d")!;
    ctx.save();
    ctx.scale(-1, 1);
    ctx.drawImage(video, -canvas.width, 0);
    ctx.restore();
    ctx.drawImage(overlay, 0, 0);
    const link = document.createElement("a");
    link.download = `optitry-${selectedProduct?.name || "snapshot"}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  const toggleFacing = async () => {
    const newMode = facingMode === "user" ? "environment" : "user";
    setFacingMode(newMode);
    if (isActive) {
      if (cameraRef.current) {
        cameraRef.current.stop?.();
        cameraRef.current = null;
      }
      setTimeout(() => startCamera(), 200);
    }
  };

  return (
    <div className={`relative bg-gray-950 rounded-2xl overflow-hidden ${isFullscreen ? "fixed inset-4 z-50" : ""}`}>
      {/* Camera feed + overlay */}
      <div className="relative aspect-[4/3] bg-gray-900 overflow-hidden">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
          style={{ transform: "scaleX(-1)", display: isActive ? "block" : "none" }}
        />
        <canvas
          ref={overlayCanvasRef}
          className="absolute inset-0 w-full h-full object-cover"
          style={{ transform: "scaleX(-1)", display: isActive ? "block" : "none" }}
        />

        {/* Not-active placeholder */}
        {!isActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-950 text-white">
            <div className="w-20 h-20 rounded-full border-2 border-gray-700 flex items-center justify-center mb-4">
              <Camera className="w-8 h-8 text-gray-500" />
            </div>
            <p className="text-gray-400 text-sm text-center px-4 mb-6">
              Activate your camera to try on glasses in real time
            </p>
            <button
              onClick={onActivate}
              className="bg-white text-black px-8 py-3 text-sm font-semibold tracking-widest uppercase hover:bg-gray-100 transition-colors"
            >
              Start Try-On
            </button>
          </div>
        )}

        {/* Loading overlay */}
        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-950/90 text-white">
            <div className="w-12 h-12 border-2 border-white border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-sm text-gray-300">Loading face tracking...</p>
          </div>
        )}

        {/* Error overlay */}
        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-950/90 text-white p-6">
            <AlertCircle className="w-10 h-10 text-red-400 mb-3" />
            <p className="text-sm text-center text-gray-300 mb-4">{error}</p>
            <button
              onClick={startCamera}
              className="bg-white text-black px-6 py-2 text-xs font-semibold tracking-wider uppercase hover:bg-gray-100"
            >
              Retry
            </button>
          </div>
        )}

        {/* Face detection status */}
        {isActive && !loading && !error && (
          <div className={`absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${
            faceDetected
              ? "bg-green-500/20 text-green-400 border border-green-500/30"
              : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
          }`}>
            <div className={`w-2 h-2 rounded-full ${faceDetected ? "bg-green-400 animate-pulse" : "bg-amber-400"}`} />
            {faceDetected ? "Face Detected" : "Face not detected. Please look at the camera."}
          </div>
        )}

        {/* Selected product label */}
        {isActive && selectedProduct && (
          <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-sm text-white px-3 py-2 rounded-lg">
            <p className="text-xs text-gray-400">Trying on</p>
            <p className="text-sm font-semibold">{selectedProduct.name}</p>
          </div>
        )}

        {/* Controls */}
        {isActive && !loading && !error && (
          <div className="absolute top-4 right-4 flex flex-col gap-2">
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="w-9 h-9 bg-black/60 backdrop-blur-sm text-white rounded-full flex items-center justify-center hover:bg-black/80 transition-colors"
              title="Fullscreen"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
            <button
              onClick={toggleFacing}
              className="w-9 h-9 bg-black/60 backdrop-blur-sm text-white rounded-full flex items-center justify-center hover:bg-black/80 transition-colors"
              title="Flip camera"
            >
              <RefreshCcw className="w-4 h-4" />
            </button>
            <button
              onClick={handleSnapshot}
              className="w-9 h-9 bg-black/60 backdrop-blur-sm text-white rounded-full flex items-center justify-center hover:bg-black/80 transition-colors"
              title="Snapshot"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Fullscreen close */}
        {isFullscreen && (
          <button
            onClick={() => setIsFullscreen(false)}
            className="absolute bottom-4 right-4 bg-white text-black px-4 py-2 text-xs font-semibold tracking-wider uppercase"
          >
            Exit Fullscreen
          </button>
        )}
      </div>

      {/* Bottom bar */}
      {isActive && !loading && !error && !selectedProduct && (
        <div className="p-4 bg-gray-900 text-center">
          <p className="text-gray-400 text-sm">
            Select a frame from the catalog below to try it on
          </p>
        </div>
      )}
    </div>
  );
}
