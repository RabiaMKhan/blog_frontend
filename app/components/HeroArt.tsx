// Wide version of the login page's desert-at-dusk art, for the home page banner
export default function HeroArt() {
  return (
    <svg
      viewBox="0 0 1200 400"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden
    >
      <defs>
        <linearGradient id="hero-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b2d86" />
          <stop offset="0.55" stopColor="#594ba0" />
          <stop offset="1" stopColor="#86819e" />
        </linearGradient>
        <linearGradient id="hero-dune-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#625d73" />
          <stop offset="1" stopColor="#41394f" />
        </linearGradient>
        <linearGradient id="hero-dune-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#41394f" />
          <stop offset="1" stopColor="#261f32" />
        </linearGradient>
      </defs>
      <rect width="1200" height="400" fill="url(#hero-sky)" />
      <circle cx="930" cy="110" r="38" fill="#fbfafb" opacity="0.14" />
      <path
        d="M0 260 C180 230 330 175 520 190 C700 205 820 250 1000 245 C1090 242 1150 232 1200 228 L1200 400 L0 400 Z"
        fill="url(#hero-dune-back)"
      />
      <path
        d="M0 330 C200 300 380 305 560 335 C720 360 880 350 1040 320 C1110 307 1160 305 1200 308 L1200 400 L0 400 Z"
        fill="url(#hero-dune-front)"
      />
    </svg>
  );
}
