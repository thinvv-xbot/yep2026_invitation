/**
 * Editorial Studio backdrop: warm ivory (#F4F3EF) melting gently into cool
 * silver-grey (#E6E8EC) with soft diffused overhead studio lighting so the
 * midnight-navy physical magazine stands out with quiet museum presence.
 */
export function AmbientBackdrop() {
  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Base warm-ivory to soft-silver studio sweep */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(160deg, #F8F7F4 0%, #F4F3EF 48%, #ECEEF1 78%, #E6E8EC 100%)',
        }}
      />

      {/* Soft diffused overhead studio softbox glow behind the magazine */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 50% 46%, rgba(255,255,255,0.82) 0%, rgba(244,243,239,0.28) 54%, rgba(214,218,226,0.28) 100%)',
        }}
      />

      {/* Delicate peripheral vignette framing the center tabletop */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 92% 88% at 50% 50%, transparent 52%, rgba(168,174,186,0.2) 100%)',
        }}
      />

      {/* Subtle architectural tabletop horizon falloff near bottom edge */}
      <div
        className="absolute inset-x-0 bottom-0 h-[32%]"
        style={{
          background:
            'linear-gradient(180deg, rgba(230,232,236,0) 0%, rgba(216,220,228,0.34) 100%)',
        }}
      />
    </div>
  );
}
