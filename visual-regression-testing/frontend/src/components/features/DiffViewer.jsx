import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  SplitSquareHorizontal,
  Layers,
  Columns2,
  Focus,
  CheckCircle,
  XCircle,
  ChevronsLeftRight,
  SlidersHorizontal,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from "lucide-react";
import { useTranslation } from "../../store/useSettingsStore";

const ZOOM_MIN = 1;
const ZOOM_MAX = 8;

function useWheelZoom(ref, onZoomDelta) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const handleWheel = (e) => {
      e.preventDefault();
      onZoomDelta(e.deltaY < 0 ? 0.25 : -0.25);
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, [ref, onZoomDelta]);
}

export default function DiffViewer({
  baselineSrc,
  currentSrc,
  diffSrc,
  regions = [],
  onApprove,
  onReject,
}) {
  const [mode, setMode] = useState("swipe");
  const [zoom, setZoom] = useState(1);
  const { t } = useTranslation();

  const hasRegions = Array.isArray(regions) && regions.length > 0;

  const changeZoom = useCallback((delta) => {
    setZoom((z) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round((z + delta) * 100) / 100)));
  }, []);

  const resetZoom = useCallback(() => setZoom(1), []);

  useEffect(() => {
    if (mode === "regions" && !hasRegions) {
      setMode("swipe");
    }
  }, [mode, hasRegions]);

  const VIEW_MODES = [
    { key: "swipe", label: t("diff.swipe"), icon: SplitSquareHorizontal },
    { key: "overlay", label: t("diff.overlay"), icon: Layers },
    { key: "side", label: t("diff.side"), icon: Columns2 },
    ...(hasRegions
      ? [{ key: "regions", label: `${t("diff.regionsMode")} (${regions.length})`, icon: Focus }]
      : []),
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800/60 bg-white dark:bg-slate-900/60 px-5 py-3 shadow-lg backdrop-blur-xl">
        <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/70">
          {VIEW_MODES.map((vm) => {
            const Icon = vm.icon;
            const isActive = mode === vm.key;
            return (
              <button
                key={vm.key}
                onClick={() => setMode(vm.key)}
                className={`relative flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold tracking-wide transition-colors duration-200 ${
                  isActive
                    ? "text-white"
                    : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                {isActive && (
                  <motion.span
                    className="absolute inset-0 rounded-lg bg-gradient-to-r from-blue-600/80 to-violet-600/80 shadow-lg shadow-blue-500/20"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  <Icon className="h-3.5 w-3.5" />
                  {vm.label}
                </span>
              </button>
            );
          })}
        </div>

        <div
          className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-1.5 dark:bg-slate-800/70"
          title={t("diff.zoomHint")}
        >
          <button
            onClick={() => changeZoom(-0.25)}
            className="rounded p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="w-12 text-center text-xs font-bold tabular-nums text-slate-700 dark:text-slate-200">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={() => changeZoom(0.25)}
            className="rounded p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            onClick={resetZoom}
            disabled={zoom === 1}
            title={t("diff.zoomReset")}
            className="rounded p-1 text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-900 disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            onClick={onApprove}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25 transition-colors hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-slate-900"
          >
            <CheckCircle className="h-4 w-4" />
            {t("diff.approve")}
            <kbd className="ml-1 hidden items-center justify-center rounded bg-emerald-800 px-1.5 py-0.5 text-[10px] font-bold uppercase text-emerald-200 sm:flex">A</kbd>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            onClick={onReject}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-500/25 transition-colors hover:bg-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-slate-900"
          >
            <XCircle className="h-4 w-4" />
            {t("diff.reject")}
            <kbd className="ml-1 hidden items-center justify-center rounded bg-rose-800 px-1.5 py-0.5 text-[10px] font-bold uppercase text-rose-200 sm:flex">R</kbd>
          </motion.button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {mode === "swipe" && (
          <motion.div
            key="swipe"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <SwipeCanvas
              baselineSrc={baselineSrc}
              currentSrc={currentSrc}
              zoom={zoom}
              onZoomDelta={changeZoom}
              onZoomReset={resetZoom}
            />
          </motion.div>
        )}
        {mode === "overlay" && (
          <motion.div
            key="overlay"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <OverlayCanvas
              baselineSrc={baselineSrc}
              diffSrc={diffSrc}
              zoom={zoom}
              onZoomDelta={changeZoom}
              onZoomReset={resetZoom}
            />
          </motion.div>
        )}
        {mode === "side" && (
          <motion.div
            key="side"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <SideBySideCanvas
              baselineSrc={baselineSrc}
              currentSrc={currentSrc}
              zoom={zoom}
              onZoomDelta={changeZoom}
              onZoomReset={resetZoom}
            />
          </motion.div>
        )}
        {mode === "regions" && (
          <motion.div
            key="regions"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <RegionsCanvas currentSrc={currentSrc} regions={regions} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function RegionsCanvas({ currentSrc, regions }) {
  const { t } = useTranslation();
  const [dims, setDims] = useState(null);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 px-1">
        <span className="h-2 w-2 rounded-full bg-red-500" />
        <span className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
          {t("diff.regionsCaption")}: {regions.length}
        </span>
      </div>
      <div
        className="overflow-auto rounded-2xl border border-slate-200 bg-slate-900 shadow-2xl dark:border-slate-700/50"
        style={{ maxHeight: "70vh" }}
      >
        <div className="relative">
          <img
            src={currentSrc}
            alt={t("diff.current")}
            className="block w-full"
            draggable={false}
            onLoad={(e) =>
              setDims({ width: e.target.naturalWidth, height: e.target.naturalHeight })
            }
          />
          {dims &&
            regions.map((region, index) => (
              <motion.div
                key={`${region.x}-${region.y}-${index}`}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: Math.min(index * 0.06, 0.8) }}
                className="absolute rounded-sm border-2 border-red-500 bg-red-500/15"
                style={{
                  left: `${(region.x / dims.width) * 100}%`,
                  top: `${(region.y / dims.height) * 100}%`,
                  width: `${(region.width / dims.width) * 100}%`,
                  height: `${(region.height / dims.height) * 100}%`,
                }}
              >
                <span className="absolute left-0 top-0 rounded-br bg-red-500 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                  {index + 1}
                </span>
              </motion.div>
            ))}
        </div>
      </div>
    </div>
  );
}

function SwipeCanvas({ baselineSrc, currentSrc, zoom, onZoomDelta, onZoomReset }) {
  const { t } = useTranslation();
  const [position, setPosition] = useState(50);
  const [isDraggingSlider, setIsDraggingSlider] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const containerRef = useRef(null);

  useWheelZoom(containerRef, onZoomDelta);

  useEffect(() => {
    if (zoom === 1) {
      setPan({ x: 0, y: 0 });
    }
  }, [zoom]);

  const calcPosition = useCallback((clientX) => {
    if (!containerRef.current) return 50;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    return Math.min(100, Math.max(0, (x / rect.width) * 100));
  }, []);

  const onPointerDown = useCallback(
    (e) => {
      e.preventDefault();
      const rect = containerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const posPixels = (position / 100) * rect.width;

      if (Math.abs(x - posPixels) < 20) {
        setIsDraggingSlider(true);
        containerRef.current?.setPointerCapture(e.pointerId);
      } else if (zoom > 1) {
        setIsPanning(true);
        setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
        containerRef.current?.setPointerCapture(e.pointerId);
      }
    },
    [position, zoom, pan]
  );

  const onPointerMove = useCallback(
    (e) => {
      if (isDraggingSlider) {
        e.preventDefault();
        setPosition(calcPosition(e.clientX));
      } else if (isPanning) {
        e.preventDefault();
        setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
      }
    },
    [isDraggingSlider, isPanning, calcPosition, panStart]
  );

  const onPointerUp = useCallback(() => {
    setIsDraggingSlider(false);
    setIsPanning(false);
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700/50 bg-slate-900 shadow-2xl ${
        zoom > 1 ? (isPanning ? "cursor-grabbing" : "cursor-grab") : "cursor-crosshair"
      }`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onDoubleClick={onZoomReset}
      style={{ touchAction: "none", height: "70vh" }}
    >
      <div
        className="h-full w-full origin-center transition-transform duration-75 ease-out"
        style={{ transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)` }}
      >
        <img
          src={baselineSrc}
          alt={t("diff.baseline")}
          className="absolute inset-0 block h-full w-full"
          style={{ objectFit: "contain" }}
          draggable={false}
        />

        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 0 0 ${position}%)` }}
        >
          <img
            src={currentSrc}
            alt={t("diff.current")}
            className="block h-full w-full"
            style={{ objectFit: "contain" }}
            draggable={false}
          />
        </div>

        <div
          className="absolute top-0 bottom-0 z-10 w-0.5"
          style={{
            left: `${position}%`,
            transform: "translateX(-50%)",
            background:
              "linear-gradient(to bottom, rgba(255,255,255,0.9), rgba(255,255,255,0.4))",
            boxShadow: "0 0 12px rgba(255,255,255,0.3)",
            cursor: "col-resize",
          }}
        >
          <div
            className={`absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 shadow-xl backdrop-blur-sm transition-transform duration-150 ${
              isDraggingSlider
                ? "scale-110 border-blue-400 bg-blue-600/90"
                : "border-white/90 bg-slate-900/80"
            }`}
          >
            <ChevronsLeftRight className="h-5 w-5 text-white" />
          </div>
        </div>
      </div>

      <SwipeLabels />
    </div>
  );
}

function SwipeLabels() {
  const { t } = useTranslation();
  return (
    <>
      <div className="pointer-events-none absolute bottom-4 left-4 rounded-lg bg-slate-900/80 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-emerald-400 shadow-lg backdrop-blur">
        {t("diff.baseline")}
      </div>
      <div className="pointer-events-none absolute bottom-4 right-4 rounded-lg bg-slate-900/80 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-blue-400 shadow-lg backdrop-blur">
        {t("diff.current")}
      </div>
    </>
  );
}

function OverlayCanvas({ baselineSrc, diffSrc, zoom, onZoomDelta, onZoomReset }) {
  const [opacity, setOpacity] = useState(70);
  const [isPanning, setIsPanning] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const containerRef = useRef(null);
  const { t } = useTranslation();

  useWheelZoom(containerRef, onZoomDelta);

  useEffect(() => {
    if (zoom === 1) {
      setPan({ x: 0, y: 0 });
    }
  }, [zoom]);

  const handlePointerDown = (e) => {
    if (zoom > 1) {
      e.preventDefault();
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e) => {
    if (isPanning) {
      e.preventDefault();
      setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
    }
  };

  const handlePointerUp = () => setIsPanning(false);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white px-5 py-3 shadow-sm backdrop-blur dark:border-slate-800/50 dark:bg-slate-900/40">
        <SlidersHorizontal className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" />
        <span className="shrink-0 text-xs font-semibold text-slate-500 dark:text-slate-400">
          {t("diff.opacityLabel")}
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={opacity}
          onChange={(e) => setOpacity(Number(e.target.value))}
          className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-slate-200 accent-blue-500 dark:bg-slate-700 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-500 [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-blue-500/30"
        />
        <span className="w-10 shrink-0 text-right text-xs font-bold tabular-nums text-slate-900 dark:text-white">
          {opacity}%
        </span>
      </div>

      <div
        ref={containerRef}
        className={`relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700/50 bg-slate-900 shadow-2xl ${zoom > 1 ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : ''}`}
        style={{ height: "70vh", touchAction: "none" }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onDoubleClick={onZoomReset}
      >
        <div className="h-full w-full origin-center transition-transform duration-75 ease-out" style={{ transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)` }}>
          <img
            src={baselineSrc}
            alt={t("diff.baseline")}
            className="absolute inset-0 block h-full w-full"
            style={{ objectFit: "contain", pointerEvents: "none" }}
          />
          <img
            src={diffSrc}
            alt={t("diff.baselineDiff")}
            className="absolute inset-0 block h-full w-full"
            style={{
              objectFit: "contain",
              opacity: opacity / 100,
              mixBlendMode: "multiply",
              pointerEvents: "none"
            }}
          />
        </div>

        <div className="pointer-events-none absolute bottom-4 left-4 rounded-lg bg-slate-900/80 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-emerald-400 shadow-lg backdrop-blur">
          {t("diff.baselineDiff")}
        </div>
      </div>
    </div>
  );
}

function SideBySideCanvas({ baselineSrc, currentSrc, zoom, onZoomDelta, onZoomReset }) {
  const { t } = useTranslation();
  const [isPanning, setIsPanning] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const gridRef = useRef(null);

  useWheelZoom(gridRef, onZoomDelta);

  useEffect(() => {
    if (zoom === 1) {
      setPan({ x: 0, y: 0 });
    }
  }, [zoom]);

  const handlePointerDown = (e) => {
    if (zoom > 1) {
      e.preventDefault();
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e) => {
    if (isPanning) {
      e.preventDefault();
      setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
    }
  };

  const handlePointerUp = () => setIsPanning(false);

  return (
    <div ref={gridRef} className="grid grid-cols-2 gap-3" onDoubleClick={onZoomReset}>
      <div className="space-y-2">
        <div className="flex items-center gap-2 px-1">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
            {t("diff.baselineFull")}
          </span>
        </div>
        <div
          className={`overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700/50 bg-slate-900 shadow-2xl relative ${zoom > 1 ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : ''}`}
          style={{ height: "70vh", touchAction: "none" }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        >
          <div className="h-full w-full origin-center transition-transform duration-75 ease-out" style={{ transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)` }}>
            <img
              src={baselineSrc}
              alt={t("diff.baselineFull")}
              className="absolute inset-0 block h-full w-full"
              style={{ objectFit: "contain", pointerEvents: "none" }}
            />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2 px-1">
          <span className="h-2 w-2 rounded-full bg-blue-400" />
          <span className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
            {t("diff.currentFull")}
          </span>
        </div>
        <div
          className={`overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700/50 bg-slate-900 shadow-2xl relative ${zoom > 1 ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : ''}`}
          style={{ height: "70vh", touchAction: "none" }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        >
          <div className="h-full w-full origin-center transition-transform duration-75 ease-out" style={{ transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)` }}>
            <img
              src={currentSrc}
              alt={t("diff.currentFull")}
              className="absolute inset-0 block h-full w-full"
              style={{ objectFit: "contain", pointerEvents: "none" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
