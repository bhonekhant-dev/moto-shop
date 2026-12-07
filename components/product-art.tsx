const ink = "#2a261f";
const paper = "#fffdf8";
const accent = "#9f2d1f";

const backgrounds: Record<string, string> = {
  helmets: "#f3ddcf",
  oil: "#f4e4b8",
  tires: "#d5e0ea",
  chains: "#e6dfd4",
  batteries: "#d5ead8",
  brakes: "#f3d4cf",
  lights: "#f7e6bf",
  accessories: "#d9e4f2",
};

function variantOf(id: string): number {
  let total = 0;
  for (const char of id) total += char.charCodeAt(0);
  return total % 3;
}

function Helmet({ variant }: { variant: number }) {
  if (variant === 1) {
    return (
      <g>
        <path
          d="M-36 2c2-30 16-46 36-46s34 16 36 46v6H-36V2z"
          fill={paper}
          stroke={ink}
          strokeWidth="2.2"
        />
        <path d="M-40 8h80l-8 10H-32L-40 8z" fill={ink} />
        <path d="M-8-28h16" stroke={ink} strokeWidth="2.2" strokeLinecap="round" />
      </g>
    );
  }
  return (
    <g>
      <path
        d="M-32 2C-32-30-18-46 0-46s32 16 32 48v8H-32V2z"
        fill={paper}
        stroke={ink}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M-26 6h52v12c0 10-10 18-26 18S-26 28-26 18V6z" fill={ink} />
      <path d="M-16 2h32" stroke={paper} strokeWidth="3" strokeLinecap="round" />
      {variant === 2 ? (
        <path d="M8-40c10 10 16 24 18 40" stroke={accent} strokeWidth="4" fill="none" />
      ) : (
        <path d="M-6-32h12" stroke={ink} strokeWidth="2.2" strokeLinecap="round" />
      )}
    </g>
  );
}

function Oil({ variant }: { variant: number }) {
  const width = variant === 2 ? 22 : 26;
  return (
    <g>
      <rect x={-width / 2} y={-46} width={width * 0.55} height="10" rx="2" fill={ink} />
      <path
        d={`M${-width} -34h${width * 2}l-4 70h-${width * 2 - 8}z`}
        fill={paper}
        stroke={ink}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <rect x={-width + 6} y={-6} width={width * 2 - 16} height="24" rx="3" fill={variant === 1 ? accent : "#e7c56a"} />
    </g>
  );
}

function Tire({ variant }: { variant: number }) {
  const ticks = Array.from({ length: 16 }, (_, index) => {
    const angle = (index / 16) * Math.PI * 2;
    const r1 = 34;
    const r2 = 40;
    return (
      <line
        key={index}
        x1={Math.cos(angle) * r1}
        y1={Math.sin(angle) * r1}
        x2={Math.cos(angle) * r2}
        y2={Math.sin(angle) * r2}
        stroke={ink}
        strokeWidth="3"
        strokeLinecap="round"
      />
    );
  });
  return (
    <g>
      <circle r="34" fill={paper} stroke={ink} strokeWidth="8" />
      <circle r="14" fill={variant === 1 ? accent : paper} stroke={ink} strokeWidth="2.2" />
      {variant !== 2 ? <circle r="4" fill={ink} /> : null}
      {ticks}
    </g>
  );
}

function Chain() {
  const links = [-42, -14, 14, 42];
  return (
    <g>
      {links.map((x) => (
        <rect
          key={x}
          x={x - 12}
          y={-16}
          width="24"
          height="32"
          rx="10"
          fill={paper}
          stroke={ink}
          strokeWidth="2.4"
        />
      ))}
    </g>
  );
}

function Battery({ variant }: { variant: number }) {
  const level = variant === 0 ? 3 : variant === 1 ? 2 : 1;
  return (
    <g>
      <rect x="-8" y="-48" width="8" height="8" rx="1" fill={ink} />
      <rect x="6" y="-48" width="8" height="8" rx="1" fill={ink} />
      <rect x="-32" y="-40" width="64" height="78" rx="8" fill={paper} stroke={ink} strokeWidth="2.2" />
      {Array.from({ length: level }, (_, index) => (
        <rect
          key={index}
          x="-20"
          y={18 - index * 16}
          width="40"
          height="10"
          rx="2"
          fill={level === 1 ? accent : "#1b6b3c"}
        />
      ))}
    </g>
  );
}

function Brake() {
  return (
    <g>
      <path
        d="M-28-8h40c10 0 16 8 16 16v8c0 12-12 20-28 20h-20c-8 0-12-6-12-14V4c0-8 6-12 4-12z"
        fill={paper}
        stroke={ink}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M-16 6h28M-16 16h28M-12 26h20" stroke={ink} strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

function Light({ variant }: { variant: number }) {
  if (variant === 1) {
    return (
      <g>
        <rect x="-40" y="-16" width="80" height="28" rx="8" fill={paper} stroke={ink} strokeWidth="2.2" />
        <rect x="-30" y="-8" width="60" height="12" rx="4" fill="#f4d36a" />
      </g>
    );
  }
  return (
    <g>
      <circle r="22" fill={variant === 2 ? "#f4d36a" : paper} stroke={ink} strokeWidth="2.2" />
      <circle r="8" fill={ink} />
      {[0, 45, 90, 135].map((deg) => (
        <line
          key={deg}
          x1="0"
          y1="-30"
          x2="0"
          y2="-40"
          stroke={ink}
          strokeWidth="2.2"
          strokeLinecap="round"
          transform={`rotate(${deg})`}
        />
      ))}
    </g>
  );
}

function Mount() {
  return (
    <g stroke={ink} strokeWidth="2.2" fill="none" strokeLinecap="round">
      <rect x="-16" y="-36" width="32" height="48" rx="4" fill={paper} />
      <path d="M0 12v18" />
      <path d="M-18 34h36" />
      <circle cy="34" r="4" fill={ink} />
    </g>
  );
}

function LockIcon() {
  return (
    <g>
      <path d="M-14-6V-18a14 14 0 0 1 28 0v12" fill="none" stroke={ink} strokeWidth="2.4" />
      <rect x="-22" y="-8" width="44" height="36" rx="6" fill={paper} stroke={ink} strokeWidth="2.2" />
      <circle cy="6" r="4" fill={ink} />
      <path d="M0 10v8" stroke={ink} strokeWidth="2.2" />
    </g>
  );
}

function Glove() {
  return (
    <g fill={paper} stroke={ink} strokeWidth="2.2" strokeLinejoin="round">
      <path d="M-20 36V8l-8-16c-2-6 2-12 8-10l6 8 2-22c0-6 8-8 12-4l2 18 4-16c2-6 10-6 12 0l2 20 6-8c4-4 12 0 10 6L24 36H-20z" />
    </g>
  );
}

function Rain() {
  return (
    <g stroke={ink} strokeWidth="2.2" fill="none" strokeLinecap="round">
      <path d="M-28-8c0-16 12-28 28-28s28 12 28 28v40H-28V-8z" fill={paper} />
      <path d="M-8-20c6 8 6 16 0 24M8-16c6 8 6 16 0 24" />
    </g>
  );
}

function Mirror() {
  return (
    <g stroke={ink} strokeWidth="2.2" fill="none" strokeLinecap="round">
      <ellipse cx="-8" cy="-16" rx="22" ry="14" fill={paper} />
      <path d="M8-8c8 10 14 22 16 40" />
    </g>
  );
}

function Cover() {
  return (
    <g>
      <path d="M-40 10c8-28 22-40 40-40s32 12 40 40v26H-40V10z" fill={paper} stroke={ink} strokeWidth="2.2" />
      <path d="M-18 18h36" stroke={ink} strokeWidth="2.2" strokeLinecap="round" />
    </g>
  );
}

function Usb() {
  return (
    <g>
      <rect x="-28" y="-20" width="56" height="36" rx="8" fill={paper} stroke={ink} strokeWidth="2.2" />
      <rect x="-8" y="-8" width="16" height="12" rx="2" fill={ink} />
      <path d="M0 16v16" stroke={ink} strokeWidth="2.2" />
    </g>
  );
}

function Seat() {
  return (
    <g>
      <path
        d="M-40 8c10-24 28-32 48-28 16 2 28 12 32 24v10H-40V8z"
        fill={paper}
        stroke={ink}
        strokeWidth="2.2"
      />
      <path d="M-20 4c12-6 28-6 40 2" stroke={ink} strokeWidth="2" fill="none" />
    </g>
  );
}

function Generic() {
  return (
    <g>
      <rect x="-28" y="-28" width="56" height="56" rx="8" fill={paper} stroke={ink} strokeWidth="2.2" />
      <path d="M-12 0h24M0-12v24" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
    </g>
  );
}

function iconArt(icon: string) {
  switch (icon) {
    case "mount":
      return <Mount />;
    case "lock":
      return <LockIcon />;
    case "glove":
      return <Glove />;
    case "rain":
      return <Rain />;
    case "mirror":
      return <Mirror />;
    case "cover":
      return <Cover />;
    case "usb":
      return <Usb />;
    case "seat":
      return <Seat />;
    default:
      return null;
  }
}

function categoryArt(category: string, variant: number) {
  switch (category) {
    case "helmets":
      return <Helmet variant={variant} />;
    case "oil":
      return <Oil variant={variant} />;
    case "tires":
      return <Tire variant={variant} />;
    case "chains":
      return <Chain />;
    case "batteries":
      return <Battery variant={variant} />;
    case "brakes":
      return <Brake />;
    case "lights":
      return <Light variant={variant} />;
    default:
      return <Generic />;
  }
}

export function ProductArt({
  category,
  id,
  icon,
  mark,
  className = "",
}: {
  category: string;
  id: string;
  icon?: string;
  mark?: string;
  className?: string;
}) {
  const variant = variantOf(id);
  const drawn = (icon && iconArt(icon)) || categoryArt(category, variant);
  return (
    <svg viewBox="0 0 160 160" className={className} aria-hidden="true">
      <rect width="160" height="160" fill={backgrounds[category] ?? "#efe6d6"} />
      <g transform="translate(80 78)">{drawn}</g>
      {mark ? (
        <text
          x="80"
          y="148"
          textAnchor="middle"
          fontSize="13"
          fontWeight="700"
          fill={ink}
          fontFamily="inherit"
        >
          {mark}
        </text>
      ) : null}
    </svg>
  );
}

export function CategoryGlyph({ category }: { category: string }) {
  return (
    <ProductArt category={category} id={category} className="h-14 w-14 rounded-xl" />
  );
}
