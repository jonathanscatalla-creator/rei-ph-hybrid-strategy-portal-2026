'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Eraser, Undo2 } from 'lucide-react';

interface SketchpadCanvasProps {
  value: string | null;
  onChange: (dataUrl: string | null) => void;
  readOnly?: boolean;
}

const PEN_COLORS = [
  { name: 'Navy', hex: '#192B41' },
  { name: 'Teal', hex: '#006D77' },
  { name: 'Blue', hex: '#004FFF' },
  { name: 'Ochre', hex: '#A67A41' },
  { name: 'Green', hex: '#4D9400' },
];

const PEN_SIZES = [
  { label: 'Fine', size: 2 },
  { label: 'Med', size: 4 },
  { label: 'Bold', size: 7 },
];

export function SketchpadCanvas({
  value,
  onChange,
  readOnly = false,
}: SketchpadCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [color, setColor] = useState('#192B41');
  const [size, setSize] = useState(4);
  const [isDrawing, setIsDrawing] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const lastRemoteRef = useRef<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (value === lastRemoteRef.current) return;
    lastRemoteRef.current = value;

    ctx.fillStyle = '#FDF8F0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (value) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = value;
    }
  }, [value]);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (readOnly) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    canvas.setPointerCapture(e.pointerId);
    setHistory((prev) => [...prev.slice(-14), canvas.toDataURL('image/png')]);

    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    setIsDrawing(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || readOnly) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const finishStroke = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    lastRemoteRef.current = dataUrl;
    onChange(dataUrl);
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || history.length === 0) return;

    const prevSnapshot = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));

    const img = new Image();
    img.onload = () => {
      ctx.fillStyle = '#FDF8F0';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const nextUrl = canvas.toDataURL('image/png');
      lastRemoteRef.current = nextUrl;
      onChange(nextUrl);
    };
    img.src = prevSnapshot;
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    setHistory((prev) => [...prev.slice(-14), canvas.toDataURL('image/png')]);
    ctx.fillStyle = '#FDF8F0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    lastRemoteRef.current = null;
    onChange(null);
  };

  return (
    <div className="space-y-2">
      {!readOnly && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-cream/70 border border-hairline rounded-lg px-2.5 py-1.5">
          <div className="flex items-center gap-1.5">
            {PEN_COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                onClick={() => setColor(c.hex)}
                aria-label={`Pen color ${c.name}`}
                className={`w-5 h-5 rounded-full border transition-transform ${
                  color === c.hex ? 'scale-110 ring-2 ring-navy/40 border-white' : 'border-black/10'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>

          <div className="flex items-center gap-1">
            {PEN_SIZES.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => setSize(s.size)}
                className={`px-2 py-0.5 rounded text-[11px] font-semibold border transition-colors ${
                  size === s.size
                    ? 'bg-navy text-cream border-navy'
                    : 'bg-white text-muted-slate border-hairline hover:text-navy'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0}
              className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold bg-white border border-hairline text-navy hover:bg-cream disabled:opacity-35"
            >
              <Undo2 className="w-3 h-3" /> Undo
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold bg-white border border-hairline text-muted-slate hover:text-red-600"
            >
              <Eraser className="w-3 h-3" /> Clear
            </button>
          </div>
        </div>
      )}

      <canvas
        ref={canvasRef}
        width={640}
        height={320}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishStroke}
        onPointerLeave={finishStroke}
        className={`w-full aspect-[2/1] rounded-lg border border-hairline bg-[#FDF8F0] touch-none ${
          readOnly ? 'cursor-default' : 'cursor-crosshair'
        }`}
      />
    </div>
  );
}
