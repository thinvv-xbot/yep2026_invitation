import { useEffect, useRef, useState } from 'react';
import type { CardSide, InvitationRecord } from '../types/invitation';
import { Page03EventDetails } from './pages/Page03EventDetails';
import { Page04Invitation } from './pages/Page04Invitation';

const CARD_WIDTH = 480;
const CARD_HEIGHT = 660;

interface InvitationCardProps {
  side: CardSide;
  invitation: InvitationRecord | null;
  isLoading: boolean;
  onFlip: (nextSide?: CardSide) => void;
}

export function InvitationCard({
  side,
  invitation,
  isLoading,
  onFlip,
}: InvitationCardProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const [scale, setScale] = useState(1);
  const [sheenKey, setSheenKey] = useState(0);
  const prevSideRef = useRef<CardSide>(side);

  useEffect(() => {
    if (prevSideRef.current !== side) {
      prevSideRef.current = side;
      setSheenKey((k) => k + 1);
    }
  }, [side]);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const computeScale = () => {
      const rect = node.getBoundingClientRect();
      const availW = Math.max(240, rect.width - 24);
      const availH = Math.max(320, rect.height - 16);
      const next = Math.min(availW / CARD_WIDTH, availH / CARD_HEIGHT, 1.06);
      setScale(Math.max(0.45, next));
    };

    computeScale();
    const ro = new ResizeObserver(computeScale);
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a, input, select, textarea')) {
      return;
    }
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      onFlip(dx < 0 ? 'back' : 'front');
    }
  };

  const isFlipped = side === 'back';

  return (
    <div
      ref={containerRef}
      className="flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden"
    >
      <div
        className="card-stage relative flex items-center justify-center"
        style={{
          width: `${CARD_WIDTH * scale}px`,
          height: `${CARD_HEIGHT * scale}px`,
        }}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        <div
          style={{
            width: `${CARD_WIDTH}px`,
            height: `${CARD_HEIGHT}px`,
            transform: `scale(${scale})`,
            transformOrigin: 'center center',
          }}
        >
          <div className={`card-inner ${isFlipped ? 'is-flipped' : ''}`}>
            {/* FRONT FACE — Page04Invitation */}
            <div
              className="card-face"
              aria-hidden={isFlipped}
            >
              <Page04Invitation
                invitation={invitation}
                isLoading={isLoading}
                onFlipToDetails={() => onFlip('back')}
              />
              {sheenKey > 0 && !isFlipped && (
                <div
                  key={`front-${sheenKey}`}
                  className="card-flip-sheen pointer-events-none absolute inset-y-0 left-0 z-30 w-1/2"
                  style={{
                    background:
                      'linear-gradient(90deg, transparent, rgba(220,238,255,0.45), transparent)',
                  }}
                  aria-hidden="true"
                />
              )}
            </div>

            {/* BACK FACE — Page03EventDetails */}
            <div
              className="card-face card-face-back"
              aria-hidden={!isFlipped}
            >
              <Page03EventDetails onFlipToFront={() => onFlip('front')} />
              {sheenKey > 0 && isFlipped && (
                <div
                  key={`back-${sheenKey}`}
                  className="card-flip-sheen pointer-events-none absolute inset-y-0 left-0 z-30 w-1/2"
                  style={{
                    background:
                      'linear-gradient(90deg, transparent, rgba(220,238,255,0.45), transparent)',
                  }}
                  aria-hidden="true"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
