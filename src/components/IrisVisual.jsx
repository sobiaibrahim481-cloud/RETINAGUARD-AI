/**
 * High-resolution realistic human iris visual with delicate clinical scanning ring
 * and crosshair overlay inspired by precision ophthalmic imaging instruments.
 */

export default function IrisVisual() {
  return (
    <div className="relative mx-auto flex aspect-square w-full max-w-[440px] items-center justify-center sm:max-w-[480px]">
      {/* Soft luminous ambient halo */}
      <div className="absolute inset-8 rounded-full bg-gradient-to-tr from-teal-300/30 via-emerald-200/20 to-sky-200/30 blur-3xl animate-scan-pulse" />

      {/* Outer precision SVG reticle & calibrated arcs */}
      <svg
        viewBox="0 0 500 500"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        {/* Static subtle outermost circle */}
        <circle
          cx="250"
          cy="250"
          r="230"
          fill="none"
          stroke="#0d9488"
          strokeWidth="1"
          strokeOpacity="0.16"
        />

        {/* Rotating segmented clinical arcs */}
        <g className="animate-slow-spin" style={{ transformOrigin: '250px 250px' }}>
          <circle
            cx="250"
            cy="250"
            r="208"
            fill="none"
            stroke="#0d9488"
            strokeWidth="1.2"
            strokeOpacity="0.28"
            strokeDasharray="64 24 14 24 110 38"
          />
          <circle
            cx="250"
            cy="250"
            r="194"
            fill="none"
            stroke="#0284c7"
            strokeWidth="0.9"
            strokeOpacity="0.22"
            strokeDasharray="4 10"
          />
        </g>

        {/* Counter-rotating fine inner ring */}
        <g className="animate-slow-spin-reverse" style={{ transformOrigin: '250px 250px' }}>
          <circle
            cx="250"
            cy="250"
            r="178"
            fill="none"
            stroke="#0f766e"
            strokeWidth="1.1"
            strokeOpacity="0.26"
            strokeDasharray="96 18 28 22"
          />
        </g>

        {/* Cardinal crosshair ticks */}
        <g stroke="#0d9488" strokeWidth="1.3" strokeOpacity="0.52" strokeLinecap="round">
          {/* Top */}
          <line x1="250" y1="8" x2="250" y2="30" />
          <line x1="242" y1="19" x2="258" y2="19" strokeOpacity="0.32" />
          {/* Bottom */}
          <line x1="250" y1="470" x2="250" y2="492" />
          <line x1="242" y1="481" x2="258" y2="481" strokeOpacity="0.32" />
          {/* Left */}
          <line x1="8" y1="250" x2="30" y2="250" />
          <line x1="19" y1="242" x2="19" y2="258" strokeOpacity="0.32" />
          {/* Right */}
          <line x1="470" y1="250" x2="492" y2="250" />
          <line x1="481" y1="242" x2="481" y2="258" strokeOpacity="0.32" />
        </g>

        {/* Corner precision alignment nodes */}
        <g fill="#0d9488" fillOpacity="0.55">
          <circle cx="250" cy="42" r="2.6" />
          <circle cx="250" cy="458" r="2.6" />
          <circle cx="42" cy="250" r="2.6" />
          <circle cx="458" cy="250" r="2.6" />
        </g>
      </svg>

      {/* Photorealistic circular iris frame */}
      <div className="relative h-[66%] w-[66%] overflow-hidden rounded-full border-2 border-white/80 bg-[#edf8f6] shadow-[0_24px_65px_-20px_rgba(13,148,136,0.42)]">
        <img
          src="/images/hero-iris.jpg"
          alt="High-resolution human iris undergoing optical screening"
          className="h-full w-full scale-[1.42] object-cover transition-transform duration-700 hover:scale-[1.47]"
        />
        {/* Delicate concentric inner glass glare ring */}
        <div className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-teal-900/15" />
      </div>

      {/* Subtle floating clinical telemetry chips */}
      <div className="glass-card absolute -left-2 bottom-14 hidden rounded-xl px-3.5 py-2 sm:flex sm:items-center sm:gap-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.18)]" />
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            DR Recall Rate
          </p>
          <p className="text-xs font-bold text-slate-900">100.0% Sensitivity</p>
        </div>
      </div>

      <div className="glass-card absolute -right-1 top-14 hidden rounded-xl px-3.5 py-2 sm:flex sm:items-center sm:gap-2.5">
        <div className="text-right">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Explainability
          </p>
          <p className="text-xs font-bold text-teal-700">Grad-CAM + CLAHE</p>
        </div>
        <span className="h-2.5 w-2.5 rounded-full bg-sky-500 shadow-[0_0_0_4px_rgba(2,132,199,0.18)]" />
      </div>
    </div>
  );
}
