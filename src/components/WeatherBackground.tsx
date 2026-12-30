import React, { useMemo } from 'react';
import type { WeatherTheme } from '../types/weather';

interface WeatherBackgroundProps {
  theme: WeatherTheme;
  isDark: boolean;
}

interface ParticleConfig {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
}

function createSeededParticles(count: number, seed: number): ParticleConfig[] {
  let s = seed;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  return Array.from({ length: count }, (_, id) => ({
    id,
    left: `${(rand() * 104 - 2).toFixed(2)}%`,
    size: rand(),
    duration: `${(rand() * 1 + 0.85).toFixed(2)}s`,
    delay: `${(-rand() * 6).toFixed(2)}s`,
    opacity: Number((0.18 + rand() * 0.28).toFixed(2)),
  }));
}

export const WeatherBackground: React.FC<WeatherBackgroundProps> = ({ theme, isDark }) => {
  const rainDrops = useMemo(() => createSeededParticles(26, 104729), []);
  const snowFlakes = useMemo(() => createSeededParticles(22, 81913), []);

  // Calm, vibrant, plain soft gradients (no busy background photos)
  const gradients: Record<WeatherTheme, string> = {
    pleasant: isDark
      ? 'linear-gradient(155deg, #0b1c17 0%, #10211c 55%, #1d1a10 100%)'
      : 'linear-gradient(155deg, #f3faf6 0%, #fffbf0 55%, #eefaf4 100%)',
    rainy: isDark
      ? 'linear-gradient(155deg, #0d181a 0%, #141926 55%, #131c20 100%)'
      : 'linear-gradient(155deg, #f0fdfa 0%, #f5f3ff 55%, #f1f5f9 100%)',
    hot: isDark
      ? 'linear-gradient(155deg, #1f110d 0%, #241216 55%, #1e150b 100%)'
      : 'linear-gradient(155deg, #fff7ed 0%, #fff1f2 55%, #fefce8 100%)',
    cold: isDark
      ? 'linear-gradient(155deg, #1a1120 0%, #151424 55%, #0e1d1f 100%)'
      : 'linear-gradient(155deg, #fdf2f8 0%, #faf5ff 55%, #f0fdfa 100%)',
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Cross-fading calm plain canvas gradients */}
      {(['pleasant', 'rainy', 'hot', 'cold'] as WeatherTheme[]).map((t) => (
        <div
          key={t}
          className="absolute inset-0 transition-opacity duration-700 ease-out"
          style={{
            background: gradients[t],
            opacity: theme === t ? 1 : 0,
          }}
        />
      ))}

      {/* Subtle corner color glow for gentle warmth without visual clutter */}
      <div
        className="absolute -top-32 right-[-6%] h-[420px] w-[420px] rounded-full blur-3xl transition-colors duration-700"
        style={{
          background:
            theme === 'hot'
              ? isDark
                ? 'rgba(251, 146, 60, 0.14)'
                : 'rgba(251, 146, 60, 0.2)'
              : theme === 'cold'
                ? isDark
                  ? 'rgba(244, 114, 182, 0.14)'
                  : 'rgba(232, 121, 249, 0.16)'
                : theme === 'rainy'
                  ? isDark
                    ? 'rgba(139, 92, 246, 0.14)'
                    : 'rgba(45, 212, 191, 0.18)'
                  : isDark
                    ? 'rgba(251, 191, 36, 0.12)'
                    : 'rgba(251, 191, 36, 0.2)',
        }}
      />
      <div
        className="absolute -bottom-32 left-[-6%] h-[380px] w-[380px] rounded-full blur-3xl transition-colors duration-700"
        style={{
          background:
            theme === 'hot'
              ? isDark
                ? 'rgba(244, 63, 94, 0.12)'
                : 'rgba(251, 113, 133, 0.16)'
              : theme === 'cold'
                ? isDark
                  ? 'rgba(45, 212, 191, 0.1)'
                  : 'rgba(192, 132, 252, 0.16)'
                : theme === 'rainy'
                  ? isDark
                    ? 'rgba(45, 212, 191, 0.12)'
                    : 'rgba(167, 139, 250, 0.15)'
                  : isDark
                    ? 'rgba(52, 211, 153, 0.12)'
                    : 'rgba(52, 211, 153, 0.18)',
        }}
      />

      {/* Light, unobtrusive rain streaks when rainy */}
      {theme === 'rainy' &&
        rainDrops.map((drop) => (
          <span
            key={drop.id}
            className="anim-rain absolute top-0 rounded-full"
            style={{
              left: drop.left,
              width: '1.5px',
              height: `${14 + drop.size * 16}px`,
              animationDuration: `${(0.8 + drop.size * 0.5).toFixed(2)}s`,
              animationDelay: drop.delay,
              opacity: drop.opacity,
              background: isDark
                ? 'linear-gradient(to bottom, transparent, rgba(94, 234, 212, 0.55))'
                : 'linear-gradient(to bottom, transparent, rgba(15, 118, 110, 0.35))',
            }}
          />
        ))}

      {/* Soft, delicate snowflakes when cold */}
      {theme === 'cold' &&
        snowFlakes.map((flake) => {
          const diameter = 2.5 + flake.size * 4;
          return (
            <span
              key={flake.id}
              className="anim-snow absolute top-0 rounded-full"
              style={{
                left: flake.left,
                width: `${diameter}px`,
                height: `${diameter}px`,
                animationDuration: `${(9 + flake.size * 8).toFixed(2)}s`,
                animationDelay: flake.delay,
                opacity: flake.opacity,
                background: isDark ? 'rgba(249, 168, 212, 0.7)' : 'rgba(190, 24, 93, 0.25)',
              }}
            />
          );
        })}
    </div>
  );
};
