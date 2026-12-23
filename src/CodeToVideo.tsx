import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

type Shape = 'circle' | 'square' | 'triangle';

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  speedY: number;
  driftX: number;
  driftSpeed: number;
  rotationSpeed: number;
  initialRotation: number;
  opacity: number;
  shape: Shape;
}

const WORDS = ['Code', 'to', 'Video'] as const;
const PARTICLE_COUNT = 28;

export const CodeToVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();

  // Deterministic particles so Remotion doesn't throw a flickering tantrum during parallel renders
  const particles = useMemo<Particle[]>(() => {
    const shapes: Shape[] = ['circle', 'square', 'triangle'];
    return Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
      id: i,
      x: random(`x-${i}`) * width,
      y: random(`y-${i}`) * height,
      size: 10 + random(`size-${i}`) * 26,
      speedY: 0.4 + random(`speedY-${i}`) * 1.1,
      driftX: 15 + random(`driftX-${i}`) * 35,
      driftSpeed: 0.015 + random(`driftSpeed-${i}`) * 0.025,
      rotationSpeed: (random(`rotSpeed-${i}`) - 0.5) * 1.6,
      initialRotation: random(`initRot-${i}`) * 360,
      opacity: 0.08 + random(`opacity-${i}`) * 0.18,
      shape: shapes[Math.floor(random(`shape-${i}`) * shapes.length)],
    }));
  }, [width, height]);

  // Subtle background glow that drifts and breathes
  const glowX = 50 + Math.sin(frame * 0.02) * 12;
  const glowY = 48 + Math.cos(frame * 0.018) * 10;

  // Accent bar spring after the final word lands
  const barProgress = spring({
    frame: frame - 52,
    fps,
    config: { damping: 16, stiffness: 120, mass: 0.8 },
  });

  // Gentle exit fade & drift during the last second
  const exitProgress = interpolate(
    frame,
    [durationInFrames - 30, durationInFrames],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const masterOpacity = 1 - exitProgress;
  const masterScale = interpolate(exitProgress, [0, 1], [1, 0.94]);

  // Very subtle continuous camera push on the typography
  const driftScale = interpolate(frame, [0, durationInFrames], [0.97, 1.04]);

  return (
    <AbsoluteFill
      style={{
        background: `
          radial-gradient(circle at ${glowX}% ${glowY}%, rgba(99, 102, 241, 0.28) 0%, rgba(15, 23, 42, 0) 55%),
          linear-gradient(160deg, #050816 0%, #0f172a 50%, #111827 100%)
        `,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        fontFamily: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
      }}
    >
      {/* Floating Geometric Particles */}
      <AbsoluteFill style={{ opacity: masterOpacity }}>
        {particles.map((p) => {
          const currentY = ((p.y - frame * p.speedY) % (height + 80) + (height + 80)) % (height + 80) - 40;
          const currentX = p.x + Math.sin(frame * p.driftSpeed + p.id) * p.driftX;
          const rotation = p.initialRotation + frame * p.rotationSpeed;

          const baseStyle: React.CSSProperties = {
            position: 'absolute',
            left: currentX,
            top: currentY,
            opacity: p.opacity,
            transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
          };

          if (p.shape === 'circle') {
            return (
              <div
                key={p.id}
                style={{
                  ...baseStyle,
                  width: p.size,
                  height: p.size,
                  borderRadius: '50%',
                  border: '2px solid rgba(165, 180, 252, 0.7)',
                }}
              />
            );
          }

          if (p.shape === 'square') {
            return (
              <div
                key={p.id}
                style={{
                  ...baseStyle,
                  width: p.size,
                  height: p.size,
                  borderRadius: 4,
                  border: '2px solid rgba(56, 189, 248, 0.65)',
                }}
              />
            );
          }

          return (
            <svg
              key={p.id}
              width={p.size}
              height={p.size}
              viewBox="0 0 24 24"
              style={baseStyle}
            >
              <polygon
                points="12,2 22,20 2,20"
                fill="none"
                stroke="rgba(192, 132, 252, 0.65)"
                strokeWidth="2"
              />
            </svg>
          );
        })}
      </AbsoluteFill>

      {/* Kinetic Typography Stack */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 12,
          opacity: masterOpacity,
          transform: `scale(${driftScale * masterScale})`,
          zIndex: 1,
        }}
      >
        {WORDS.map((word, index) => {
          const delay = 12 + index * 12;
          const progress = spring({
            frame: frame - delay,
            fps,
            config: {
              damping: 14,
              stiffness: 110,
              mass: 0.9,
            },
          });

          const translateY = interpolate(progress, [0, 1], [150, 0]);
          const rotate = interpolate(progress, [0, 1], [6, 0]);
          const opacity = interpolate(progress, [0, 0.45], [0, 1], {
            extrapolateRight: 'clamp',
          });

          const isConnector = word === 'to';
          const isHighlight = word === 'Video';

          return (
            <div
              key={word}
              style={{
                overflow: 'hidden',
                padding: '4px 20px',
              }}
            >
              <div
                style={{
                  transform: `translateY(${translateY}%) rotate(${rotate}deg)`,
                  opacity,
                  fontSize: isConnector ? 84 : 168,
                  fontWeight: isConnector ? 400 : 800,
                  fontStyle: isConnector ? 'italic' : 'normal',
                  letterSpacing: isConnector ? '0.08em' : '-0.04em',
                  lineHeight: 1.02,
                  color: isConnector ? '#94a3b8' : '#f8fafc',
                  ...(isHighlight
                    ? {
                        background: 'linear-gradient(90deg, #38bdf8 0%, #818cf8 50%, #c084fc 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                      }
                    : {}),
                }}
              >
                {word}
              </div>
            </div>
          );
        })}

        {/* Animated Accent Underline */}
        <div
          style={{
            marginTop: 28,
            height: 8,
            width: interpolate(barProgress, [0, 1], [0, 260]),
            borderRadius: 999,
            background: 'linear-gradient(90deg, #38bdf8, #818cf8, #c084fc)',
            opacity: interpolate(barProgress, [0, 0.2], [0, 1], {
              extrapolateRight: 'clamp',
            }),
            boxShadow: '0 0 24px rgba(129, 140, 248, 0.6)',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
