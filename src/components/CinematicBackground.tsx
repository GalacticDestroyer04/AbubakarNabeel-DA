/**
 * Fixed full-viewport cinematic investigation room background asset with a dark
 * readability overlay and understated red/blue ambient police-light reflections.
 */
export function CinematicBackground() {
  return (
    <div
      aria-hidden="true"
      data-testid="cinematic-background"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#08090D]"
    >
      {/* Generated photorealistic investigation room backdrop */}
      <div className="investigation-room-photo absolute inset-0" />

      {/* Dark translucent overlay ensuring strong foreground text readability */}
      <div className="investigation-room-scrim absolute inset-0" />

      {/* Subtle left crimson emergency-light reflection echoing the left window vehicle */}
      <div
        className="ambient-red-sweep absolute -left-24 top-[22%] h-[34rem] w-[34rem] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(167, 25, 36, 0.28) 0%, rgba(112, 16, 24, 0.1) 46%, transparent 72%)',
        }}
      />

      {/* Subtle right muted blue emergency-light reflection echoing the right window vehicle */}
      <div
        className="ambient-blue-sweep absolute -right-24 top-[20%] h-[34rem] w-[34rem] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(30, 68, 128, 0.26) 0%, rgba(18, 42, 82, 0.1) 48%, transparent 72%)',
        }}
      />

      {/* Subtle secondary lower reflections for atmospheric depth */}
      <div
        className="ambient-blue-sweep absolute -left-20 bottom-[4%] h-[28rem] w-[32rem] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(22, 48, 92, 0.18) 0%, rgba(14, 30, 60, 0.06) 44%, transparent 70%)',
        }}
      />
      <div
        className="ambient-red-sweep absolute -right-20 bottom-[6%] h-[28rem] w-[32rem] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(138, 20, 28, 0.18) 0%, rgba(92, 12, 18, 0.06) 44%, transparent 70%)',
        }}
      />

      {/* Subtle fine grain and soft outer edge vignette */}
      <div className="film-grain absolute inset-0 opacity-45" />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 84% 78% at 50% 44%, transparent 48%, rgba(4, 5, 8, 0.56) 100%)',
        }}
      />
    </div>
  );
}
