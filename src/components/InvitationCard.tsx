import { useCallback, useEffect, useRef, useState } from 'react';
import type { CardSide, InvitationRecord } from '../types/invitation';
import { Page03EventDetails } from './pages/Page03EventDetails';
import { Page04Invitation } from './pages/Page04Invitation';

const CARD_WIDTH = 480;
const CARD_HEIGHT = 660;

interface InvitationCardProps {
  side: CardSide;
  invitation: InvitationRecord | null;
  isLoading: boolean;
  activeCompanionIndex: number | null;
  onSelectCompanion: (index: number | null) => void;
  onFlip: (nextSide?: CardSide) => void;
}

interface VelocitySample {
  x: number;
  t: number;
}

interface PhysicsState {
  rotY: number;
  rotX: number;
  velY: number;
  velX: number;
  targetY: number;
  targetX: number;
  lift: number;
  liftVel: number;
  isDragging: boolean;
  isHovering: boolean;
  pointerId: number | null;
  pointerType: string;
  startX: number;
  startY: number;
  startTargetY: number;
  velocitySamples: VelocitySample[];
  dragMoved: boolean;
  lastFrameTime: number;
  rafId: number | null;
}

function getSideForAngle(deg: number): CardSide {
  const halfTurns = Math.round(deg / 180);
  return Math.abs(halfTurns) % 2 === 1 ? 'back' : 'front';
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function InvitationCard({
  side,
  invitation,
  isLoading,
  activeCompanionIndex,
  onSelectCompanion,
  onFlip,
}: InvitationCardProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const frontGlareRef = useRef<HTMLDivElement | null>(null);
  const backGlareRef = useRef<HTMLDivElement | null>(null);

  const [scale, setScale] = useState(1);
  const [draggingUi, setDraggingUi] = useState(false);

  const lastSideRef = useRef<CardSide>(side);
  const reducedMotionRef = useRef(false);

  const physicsRef = useRef<PhysicsState>({
    rotY: side === 'back' ? 180 : 0,
    rotX: 0,
    velY: 0,
    velX: 0,
    targetY: side === 'back' ? 180 : 0,
    targetX: 0,
    lift: 0,
    liftVel: 0,
    isDragging: false,
    isHovering: false,
    pointerId: null,
    pointerType: 'mouse',
    startX: 0,
    startY: 0,
    startTargetY: side === 'back' ? 180 : 0,
    velocitySamples: [],
    dragMoved: false,
    lastFrameTime: 0,
    rafId: null,
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      reducedMotionRef.current = mq.matches;
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const computeScale = () => {
      const rect = node.getBoundingClientRect();
      const isCompact = rect.width < 520;
      const availW = Math.max(240, rect.width - (isCompact ? 24 : 36));
      const availH = Math.max(320, rect.height - (isCompact ? 18 : 28));
      const next = Math.min(availW / CARD_WIDTH, availH / CARD_HEIGHT, 1.04);
      setScale(Math.max(0.45, next));
    };

    computeScale();
    const ro = new ResizeObserver(computeScale);
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  const applyVisuals = useCallback((p: PhysicsState) => {
    const inner = innerRef.current;
    if (!inner) return;

    const radY = (p.rotY * Math.PI) / 180;
    const cosY = Math.cos(radY);
    const sinY = Math.sin(radY);
    const absCosY = Math.abs(cosY);

    // Extra depth lift while spinning through 90° (scaled gently on compact screens to avoid clipping)
    const liftScale = scale < 0.78 ? 0.68 : 1;
    const edgeLift = (1 - absCosY) * 26 * liftScale;
    const zLift = p.lift * 30 * liftScale + edgeLift;
    const yLift = -p.lift * 5 * liftScale;

    inner.style.transform = `perspective(1450px) translate3d(0, ${yLift.toFixed(2)}px, ${zLift.toFixed(2)}px) rotateX(${p.rotX.toFixed(3)}deg) rotateY(${p.rotY.toFixed(3)}deg)`;

    const shadow = shadowRef.current;
    if (shadow) {
      const shiftX = -sinY * 20;
      const shiftY = 16 + p.lift * 14 * liftScale + edgeLift * 0.3;
      const widthScale = Math.max(0.26, absCosY * 0.96 + 0.04);
      const shadowOpacity = clamp(0.44 + (1 - absCosY) * 0.16 + p.lift * 0.14, 0.28, 0.74);
      shadow.style.transform = `translate3d(${shiftX.toFixed(2)}px, ${shiftY.toFixed(2)}px, 0) scaleX(${widthScale.toFixed(3)}) scaleY(${(0.96 + p.lift * 0.05).toFixed(3)})`;
      shadow.style.opacity = shadowOpacity.toFixed(3);
    }

    if (reducedMotionRef.current) {
      if (frontGlareRef.current) frontGlareRef.current.style.opacity = '0';
      if (backGlareRef.current) backGlareRef.current.style.opacity = '0';
      return;
    }

    // Subtle specular sheen using normal alpha compositing (rock-solid on iOS Safari)
    const glareX = clamp(50 + sinY * 62, 5, 95);
    const glareY = clamp(50 - p.rotX * 2.2, 10, 90);
    const angleEnergy = clamp(Math.abs(sinY) * 0.9 + Math.abs(p.rotX) / 36, 0, 1);

    const frontGlare = frontGlareRef.current;
    if (frontGlare) {
      const op = cosY > 0 ? angleEnergy * 0.14 : 0;
      frontGlare.style.opacity = op.toFixed(3);
      if (op > 0.01) {
        frontGlare.style.background = `radial-gradient(64% 54% at ${glareX.toFixed(1)}% ${glareY.toFixed(1)}%, rgba(220, 240, 255, 0.7) 0%, rgba(53, 184, 255, 0.18) 42%, transparent 74%)`;
      }
    }

    const backGlare = backGlareRef.current;
    if (backGlare) {
      const op = cosY < 0 ? angleEnergy * 0.14 : 0;
      backGlare.style.opacity = op.toFixed(3);
      if (op > 0.01) {
        const backGlareX = 100 - glareX;
        backGlare.style.background = `radial-gradient(64% 54% at ${backGlareX.toFixed(1)}% ${glareY.toFixed(1)}%, rgba(220, 240, 255, 0.7) 0%, rgba(53, 184, 255, 0.18) 42%, transparent 74%)`;
      }
    }
  }, [scale]);

  const stepPhysics = useCallback(
    (now: number) => {
      const p = physicsRef.current;
      const dt = p.lastFrameTime ? Math.min(0.05, (now - p.lastFrameTime) / 1000) : 1 / 60;
      p.lastFrameTime = now;

      const reduced = reducedMotionRef.current;
      const stiffness = p.isDragging ? 320 : p.isHovering ? 120 : reduced ? 420 : 155;
      const damping = p.isDragging ? 30 : p.isHovering ? 20 : reduced ? 44 : 23;

      const targetLift = p.isDragging ? 0.9 : p.isHovering ? 0.22 : 0;

      // Damped spring integration
      const accY = (p.targetY - p.rotY) * stiffness - p.velY * damping;
      const accX = (p.targetX - p.rotX) * stiffness - p.velX * damping;
      const accLift = (targetLift - p.lift) * 140 - p.liftVel * 19;

      p.velY += accY * dt;
      p.velX += accX * dt;
      p.liftVel += accLift * dt;

      p.rotY += p.velY * dt;
      p.rotX += p.velX * dt;
      p.lift = clamp(p.lift + p.liftVel * dt, 0, 1.35);

      applyVisuals(p);

      const settled =
        !p.isDragging &&
        Math.abs(p.targetY - p.rotY) < 0.04 &&
        Math.abs(p.velY) < 0.08 &&
        Math.abs(p.targetX - p.rotX) < 0.04 &&
        Math.abs(p.velX) < 0.08 &&
        Math.abs(targetLift - p.lift) < 0.008 &&
        Math.abs(p.liftVel) < 0.01;

      if (settled) {
        p.rotY = p.targetY;
        p.rotX = p.targetX;
        p.velY = 0;
        p.velX = 0;
        p.lift = targetLift;
        p.liftVel = 0;
        p.rafId = null;
        p.lastFrameTime = 0;
        applyVisuals(p);
        return;
      }

      p.rafId = window.requestAnimationFrame(stepPhysics);
    },
    [applyVisuals]
  );

  const wakeLoop = useCallback(() => {
    const p = physicsRef.current;
    if (p.rafId === null) {
      p.lastFrameTime = 0;
      p.rafId = window.requestAnimationFrame(stepPhysics);
    }
  }, [stepPhysics]);

  useEffect(() => {
    applyVisuals(physicsRef.current);
    const handleInterrupt = () => {
      const p = physicsRef.current;
      if (!p.isDragging) return;
      p.isDragging = false;
      p.pointerId = null;
      p.velocitySamples = [];
      p.targetY = Math.round(p.targetY / 180) * 180;
      p.targetX = 0;
      setDraggingUi(false);
      const nextSide = getSideForAngle(p.targetY);
      if (nextSide !== lastSideRef.current) {
        lastSideRef.current = nextSide;
        onFlip(nextSide);
      }
      wakeLoop();
    };
    window.addEventListener('blur', handleInterrupt);
    document.addEventListener('visibilitychange', handleInterrupt);
    return () => {
      window.removeEventListener('blur', handleInterrupt);
      document.removeEventListener('visibilitychange', handleInterrupt);
      if (physicsRef.current.rafId !== null) {
        window.cancelAnimationFrame(physicsRef.current.rafId);
        physicsRef.current.rafId = null;
      }
    };
  }, [applyVisuals, onFlip, wakeLoop]);

  // Sync external flips (buttons, keyboard shortcuts, card CTA buttons)
  useEffect(() => {
    if (side === lastSideRef.current) return;
    lastSideRef.current = side;
    const p = physicsRef.current;
    if (p.isDragging) return;

    const currentHalfTurns = Math.round(p.targetY / 180);
    const currentSide: CardSide = Math.abs(currentHalfTurns) % 2 === 1 ? 'back' : 'front';
    if (currentSide !== side) {
      p.targetY = (currentHalfTurns + (side === 'back' ? 1 : -1)) * 180;
      // Add subtle physical impulse so button flips feel weighted and effortless
      if (!reducedMotionRef.current) {
        p.liftVel = Math.max(p.liftVel, 2.4);
      }
      wakeLoop();
    }
  }, [side, wakeLoop]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if ((e.target as HTMLElement).closest('button, a, [role="tab"], input, select, textarea')) {
      physicsRef.current.dragMoved = false;
      return;
    }

    const p = physicsRef.current;
    // Ignore additional fingers during an active touch drag
    if (p.isDragging && p.pointerId !== e.pointerId) return;

    const now = performance.now();
    p.isDragging = true;
    p.pointerId = e.pointerId;
    p.pointerType = e.pointerType;
    p.startX = e.clientX;
    p.startY = e.clientY;
    p.startTargetY = p.targetY;
    p.velocitySamples = [{ x: e.clientX, t: now }];
    p.dragMoved = false;

    setDraggingUi(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic pointer capture errors
    }
    wakeLoop();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = physicsRef.current;

    if (p.isDragging && p.pointerId === e.pointerId) {
      const now = performance.now();
      p.velocitySamples.push({ x: e.clientX, t: now });
      // Keep only the last ~100ms of samples for jitter-free mobile flick velocity
      const cutoff = now - 100;
      while (p.velocitySamples.length > 2 && p.velocitySamples[0].t < cutoff) {
        p.velocitySamples.shift();
      }

      const totalDx = e.clientX - p.startX;
      const totalDy = e.clientY - p.startY;
      const moveThreshold = p.pointerType === 'touch' ? 7 : 5;
      if (Math.hypot(totalDx, totalDy) > moveThreshold) {
        p.dragMoved = true;
      }

      // Comfortable thumb swipe on touch (~58% of card width = 180° flip)
      const renderedW = CARD_WIDTH * scale;
      const degPerPx =
        p.pointerType === 'touch'
          ? 180 / Math.max(150, renderedW * 0.58)
          : 0.5 / Math.max(0.65, scale);

      p.targetY = p.startTargetY + totalDx * degPerPx;
      p.targetX = clamp(-totalDy * (p.pointerType === 'touch' ? 0.14 : 0.16), -26, 26);
      wakeLoop();
      return;
    }

    // Smooth 3D hover tilt on desktop mice; freeze target while pressing a button so clicks never jitter
    if (e.pointerType !== 'mouse' || reducedMotionRef.current || e.buttons !== 0) return;
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const nx = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
    const ny = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
    const baseHalfTurn = Math.round(p.targetY / 180) * 180;

    p.isHovering = true;
    p.targetY = baseHalfTurn + nx * 5.2;
    p.targetX = -ny * 4.5;
    wakeLoop();
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = physicsRef.current;
    if (!p.isDragging || p.pointerId !== e.pointerId) return;

    const now = performance.now();
    p.velocitySamples.push({ x: e.clientX, t: now });
    const cutoff = now - 100;
    while (p.velocitySamples.length > 2 && p.velocitySamples[0].t < cutoff) {
      p.velocitySamples.shift();
    }

    // Average release velocity across the recent touch/pointer window (px/ms)
    let releaseVx = 0;
    if (p.velocitySamples.length >= 2) {
      const first = p.velocitySamples[0];
      const last = p.velocitySamples[p.velocitySamples.length - 1];
      const dt = Math.max(12, last.t - first.t);
      releaseVx = (last.x - first.x) / dt;
    }

    const wasTouch = p.pointerType === 'touch';
    p.isDragging = false;
    p.pointerId = null;
    p.velocitySamples = [];
    setDraggingUi(false);

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if already released
    }

    const totalDx = e.clientX - p.startX;
    const startSnap = Math.round(p.startTargetY / 180) * 180;

    // Velocity-projected snap to nearest 180° card face
    const projectedY = p.targetY + releaseVx * (wasTouch ? 240 : 205);
    let snappedY = Math.round(projectedY / 180) * 180;

    // Reward quick intentional thumb flicks even on shorter swipes
    const flickThreshold = wasTouch ? 0.28 : 0.38;
    const minFlickDist = wasTouch ? 22 : 30;
    if (snappedY === startSnap && Math.abs(totalDx) > minFlickDist && Math.abs(releaseVx) > flickThreshold) {
      snappedY = startSnap + (releaseVx > 0 ? 180 : -180);
    }

    p.targetY = snappedY;
    p.targetX = 0;

    // Pass gentle angular momentum into the spring settle
    p.velY = clamp(p.velY + releaseVx * (wasTouch ? 130 : 110), -760, 760);

    const nextSide = getSideForAngle(snappedY);
    if (nextSide !== lastSideRef.current) {
      lastSideRef.current = nextSide;
      onFlip(nextSide);
    }

    // Clear dragMoved right after the current gesture event turn so a future button tap is never swallowed
    if (p.dragMoved) {
      window.setTimeout(() => {
        physicsRef.current.dragMoved = false;
      }, 0);
    }

    wakeLoop();
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = physicsRef.current;
    if (p.isDragging) return;
    if (e.pointerType !== 'mouse') return;
    p.isHovering = false;
    p.targetY = Math.round(p.targetY / 180) * 180;
    p.targetX = 0;
    wakeLoop();
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a, [role="tab"]')) {
      physicsRef.current.dragMoved = false;
      return;
    }
    if (physicsRef.current.dragMoved) {
      e.preventDefault();
      e.stopPropagation();
      physicsRef.current.dragMoved = false;
    }
  };

  const isFlipped = side === 'back';

  return (
    <div
      ref={containerRef}
      className="flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden"
    >
      <div
        ref={stageRef}
        className={`card-stage flex items-center justify-center ${draggingUi ? 'is-dragging' : ''}`}
        style={{
          width: `${CARD_WIDTH * scale}px`,
          height: `${CARD_HEIGHT * scale}px`,
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onPointerLeave={handlePointerLeave}
        onClickCapture={handleClickCapture}
        title="Kéo để xoay 3D hoặc lật thiệp"
      >
        <div
          className="card-scaler"
          style={{
            transform: `scale(${scale})`,
          }}
        >
          <div ref={shadowRef} className="card-floor-shadow" aria-hidden="true" />

          <div ref={innerRef} className="card-inner">
            {/* FRONT FACE — Page04Invitation */}
            <div
              className={`card-face card-face-front ${
                isFlipped ? 'z-0 pointer-events-none' : 'z-10 pointer-events-auto'
              }`}
              aria-hidden={isFlipped}
            >
              <Page04Invitation
                invitation={invitation}
                isLoading={isLoading}
                activeCompanionIndex={activeCompanionIndex}
                onSelectCompanion={onSelectCompanion}
                onFlipToDetails={() => onFlip('back')}
              />
              <div ref={frontGlareRef} className="card-dynamic-glare" aria-hidden="true" />
            </div>

            {/* BACK FACE — Page03EventDetails */}
            <div
              className={`card-face card-face-back ${
                isFlipped ? 'z-10 pointer-events-auto' : 'z-0 pointer-events-none'
              }`}
              aria-hidden={!isFlipped}
            >
              <Page03EventDetails onFlipToFront={() => onFlip('front')} />
              <div ref={backGlareRef} className="card-dynamic-glare" aria-hidden="true" />
            </div>

            {/* Physical cardstock slab edges */}
            <div className="card-edge card-edge-left" aria-hidden="true" />
            <div className="card-edge card-edge-right" aria-hidden="true" />
            <div className="card-edge card-edge-top" aria-hidden="true" />
            <div className="card-edge card-edge-bottom" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}
