import { motion } from 'motion/react';

/**
 * Custom Obsidian Garden architectural-botanical brand emblem.
 * Combines a classical stone arch with a minimalist central botanical rib.
 */
export function BrandEmblem({ size = 40, variant = 'sidebar' }) {
  const isLight = variant === 'light';
  const strokeArch = isLight ? '#A47751' : '#C29A70';
  const strokeLeaf = isLight ? '#36574A' : '#9CB8A0';
  const strokeBase = isLight ? '#29342D' : '#E5E7DC';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M11 38V22C11 14.8203 16.8203 9 24 9C31.1797 9 37 14.8203 37 22V38"
        stroke={strokeArch}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M16 38V23C16 18.5817 19.5817 15 24 15C28.4183 15 32 18.5817 32 23V38"
        stroke={strokeArch}
        strokeWidth="0.9"
        strokeOpacity="0.45"
        strokeLinecap="round"
      />
      <path
        d="M24 38V17.5"
        stroke={strokeLeaf}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M24 23C19.5 23 17 20 17 20C17 20 19.5 17 24 17"
        stroke={strokeLeaf}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24 29.5C28.5 29.5 31 26.5 31 26.5C31 26.5 28.5 23.5 24 23.5"
        stroke={strokeLeaf}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line
        x1="8.5"
        y1="38"
        x2="39.5"
        y2="38"
        stroke={strokeBase}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Architectural conservatory arch with subtle botanical linework
 * used inside the Login / Register sanctuary frame.
 */
export function ArchitecturalSanctuaryArt() {
  return (
    <svg
      className="sanctuary-art-svg"
      viewBox="0 0 360 480"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Subtle topographic rings */}
      <motion.path
        d="M18 420C70 360 120 390 185 335C250 280 295 305 348 250"
        stroke="currentColor"
        strokeOpacity="0.1"
        strokeWidth="1"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.path
        d="M12 452C82 396 142 422 204 372C266 322 304 338 352 292"
        stroke="currentColor"
        strokeOpacity="0.08"
        strokeWidth="1"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 2.1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      />

      {/* Outer stone arch */}
      <motion.path
        d="M52 440V192C52 121.308 109.308 64 180 64C250.692 64 308 121.308 308 192V440"
        stroke="#C29A70"
        strokeOpacity="0.52"
        strokeWidth="1.25"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
      />
      {/* Inner recessed arch */}
      <motion.path
        d="M78 440V198C78 141.667 123.667 96 180 96C236.333 96 282 141.667 282 198V440"
        stroke="#9CB8A0"
        strokeOpacity="0.34"
        strokeWidth="0.9"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.5, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
      />
      {/* Subtle architectural transom line */}
      <motion.line
        x1="78"
        y1="210"
        x2="282"
        y2="210"
        stroke="#C29A70"
        strokeOpacity="0.22"
        strokeWidth="0.8"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.9, delay: 0.5 }}
      />

      {/* Minimalist central botanical stem & delicate vein leaves */}
      <motion.path
        d="M180 440C179 355 181 268 180 156"
        stroke="#9CB8A0"
        strokeOpacity="0.72"
        strokeWidth="1.4"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.3, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
      />

      {/* Left lower leaf */}
      <motion.path
        d="M180 342C146 336 121 312 118 282C148 284 174 304 180 342Z"
        stroke="#9CB8A0"
        strokeOpacity="0.58"
        strokeWidth="1.1"
        fill="rgba(156, 184, 160, 0.06)"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1, delay: 0.7 }}
      />
      {/* Right mid leaf */}
      <motion.path
        d="M180 286C214 278 238 254 242 224C212 228 188 250 180 286Z"
        stroke="#C29A70"
        strokeOpacity="0.52"
        strokeWidth="1.1"
        fill="rgba(194, 154, 112, 0.05)"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1, delay: 0.85 }}
      />
      {/* Left upper leaf */}
      <motion.path
        d="M180 232C154 222 138 202 136 178C158 182 174 202 180 232Z"
        stroke="#9CB8A0"
        strokeOpacity="0.52"
        strokeWidth="1.05"
        fill="rgba(156, 184, 160, 0.05)"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.95, delay: 1 }}
      />
      {/* Right crown leaf */}
      <motion.path
        d="M180 188C202 178 216 162 218 142C198 146 186 164 180 188Z"
        stroke="#9CB8A0"
        strokeOpacity="0.6"
        strokeWidth="1"
        fill="rgba(156, 184, 160, 0.05)"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.9, delay: 1.12 }}
      />
      {/* Apex bud */}
      <motion.circle
        cx="180"
        cy="148"
        r="3.2"
        fill="#C29A70"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 0.9 }}
        transition={{ duration: 0.5, delay: 1.3 }}
      />

      {/* Base datum line */}
      <motion.line
        x1="34"
        y1="440"
        x2="326"
        y2="440"
        stroke="#C29A70"
        strokeOpacity="0.45"
        strokeWidth="1.2"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.9, delay: 0.2 }}
      />
    </svg>
  );
}

/**
 * Delicate architectural-botanical corner sprig used sparingly on hero headers and dossiers.
 */
export function BotanicalSprig({ className = '' }) {
  return (
    <svg
      className={`botanical-sprig ${className}`}
      viewBox="0 0 180 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M168 134C138 98 106 66 56 36"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeOpacity="0.55"
        strokeLinecap="round"
      />
      <path
        d="M118 82C116 58 102 42 82 36C86 58 98 76 118 82Z"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.42"
      />
      <path
        d="M138 102C152 84 156 64 148 44C132 58 128 78 138 102Z"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.36"
      />
      <path
        d="M84 56C72 40 54 32 34 30C44 48 62 58 84 56Z"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.45"
      />
      <path
        d="M12 134H170"
        stroke="currentColor"
        strokeWidth="0.7"
        strokeOpacity="0.22"
      />
    </svg>
  );
}

/**
 * Ultra-subtle topographic contour line backdrop for the main workspace.
 */
export function TopographicBackdrop() {
  return (
    <svg
      className="topo-backdrop"
      viewBox="0 0 1440 900"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M-80 260C180 180 340 310 560 220C780 130 980 250 1240 160C1360 118 1450 140 1520 120"
        stroke="var(--contour-stroke)"
        strokeWidth="1.2"
      />
      <path
        d="M-80 340C200 255 370 390 610 295C850 200 1040 330 1300 240C1400 205 1470 220 1520 200"
        stroke="var(--contour-stroke)"
        strokeWidth="1"
      />
      <path
        d="M-80 720C210 640 420 770 680 680C940 590 1160 715 1520 600"
        stroke="var(--contour-stroke)"
        strokeWidth="1.1"
      />
      <path
        d="M-80 790C230 710 460 830 740 745C1020 660 1220 780 1520 680"
        stroke="var(--contour-stroke)"
        strokeWidth="0.9"
      />
    </svg>
  );
}

