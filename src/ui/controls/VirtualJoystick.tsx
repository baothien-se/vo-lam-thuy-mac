import { useRef, useState } from 'react';
import { audioManager } from '../../audio/audioManager';
import { inputManager } from '../../game/input/inputManager';

const MAX_RADIUS = 52;

export function VirtualJoystick() {
  const pointerIdRef = useRef<number | null>(null);
  const originRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [active, setActive] = useState(false);
  const [origin, setOrigin] = useState({ x: 0, y: 0 });
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== null) return;
    audioManager.unlock();
    e.currentTarget.setPointerCapture(e.pointerId);
    pointerIdRef.current = e.pointerId;
    const rect = e.currentTarget.getBoundingClientRect();
    const ox = e.clientX - rect.left;
    const oy = e.clientY - rect.top;
    originRef.current = { x: ox, y: oy };
    setOrigin({ x: ox, y: oy });
    setKnob({ x: 0, y: 0 });
    setActive(true);
    inputManager.setJoystick(0, 0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - rect.left - originRef.current.x;
    const dy = e.clientY - rect.top - originRef.current.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(MAX_RADIUS, dist);
    const angle = Math.atan2(dy, dx);
    const kx = dist > 2 ? Math.cos(angle) * clamped : 0;
    const ky = dist > 2 ? Math.sin(angle) * clamped : 0;
    setKnob({ x: kx, y: ky });
    inputManager.setJoystick(kx / MAX_RADIUS, ky / MAX_RADIUS);
  };

  const release = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    pointerIdRef.current = null;
    setActive(false);
    setKnob({ x: 0, y: 0 });
    inputManager.setJoystick(0, 0);
  };

  return (
    <div
      className="fixed left-0 bottom-0 w-[44vw] max-w-[300px] h-[44vh] max-h-[280px] z-20 touch-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={release}
      onPointerCancel={release}
      aria-label="Virtual Movement Joystick"
    >
      {/* Subtle resting hint ring for mobile thumb */}
      {!active && (
        <div className="pointer-events-none absolute left-7 bottom-7 w-24 h-24 rounded-full border border-amber-200/20 bg-black/15 flex items-center justify-center sm:opacity-40 opacity-75">
          <div className="w-9 h-9 rounded-full border border-amber-200/35 bg-amber-100/10" />
        </div>
      )}

      {active && (
        <div
          className="pointer-events-none absolute w-28 h-28 -ml-14 -mt-14 rounded-full border-2 border-amber-300/50 bg-stone-950/35 backdrop-blur-[1px]"
          style={{ left: origin.x, top: origin.y }}
        >
          <div
            className="absolute left-1/2 top-1/2 w-12 h-12 -ml-6 -mt-6 rounded-full bg-gradient-to-br from-amber-300/85 to-red-700/85 border border-amber-100/70 shadow-lg"
            style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
          />
        </div>
      )}
    </div>
  );
}
