import { ReactNode, useId } from 'react';

export function SparkleStarSvg({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <path
        d="M16 2C16.7 10.2 21.8 15.3 30 16C21.8 16.7 16.7 21.8 16 30C15.3 21.8 10.2 16.7 2 16C10.2 15.3 15.3 10.2 16 2Z"
        stroke="#4A3F3D"
        strokeWidth="1.5"
        strokeLinejoin="round"
        fill="#FAF6F0"
        fillOpacity="0.6"
      />
    </svg>
  );
}

/**
 * Paired hand-drawn 4-point sparkle cluster matching the scrapbook margins.
 */
export function DoubleSparkleSvg({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={className}>
      <path
        d="M18 12C18.8 20.5 23.5 25.2 32 26C23.5 26.8 18.8 31.5 18 40C17.2 31.5 12.5 26.8 4 26C12.5 25.2 17.2 20.5 18 12Z"
        stroke="#4A3F3D"
        strokeWidth="1.5"
        strokeLinejoin="round"
        fill="#FAF6F0"
        fillOpacity="0.55"
      />
      <path
        d="M35 4C35.5 9 38 11.5 43 12C38 12.5 35.5 15 35 20C34.5 15 32 12.5 27 12C32 11.5 34.5 9 35 4Z"
        stroke="#4A3F3D"
        strokeWidth="1.35"
        strokeLinejoin="round"
        fill="#FAF6F0"
        fillOpacity="0.55"
      />
    </svg>
  );
}

/**
 * Delicate slender crimson line-art ribbon bow matching the reference screenshots.
 */
export function RibbonBowSvg({ className = 'w-14 h-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 64" fill="none" aria-hidden="true" className={className}>
      <path
        d="M35 16C26 7 12 7 10 15C8 22 22 24 34 18"
        stroke="#7C1D1D"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M34 17C26 12 16 11 14 15"
        stroke="#7C1D1D"
        strokeOpacity="0.45"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path
        d="M37 16C46 7 60 7 62 15C64 22 50 24 38 18"
        stroke="#7C1D1D"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M38 17C46 12 56 11 58 15"
        stroke="#7C1D1D"
        strokeOpacity="0.45"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path
        d="M34 19C29 31 28 45 32 58"
        stroke="#7C1D1D"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M38 19C44 30 48 44 46 57"
        stroke="#7C1D1D"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <ellipse
        cx="36"
        cy="17.5"
        rx="3.4"
        ry="2.8"
        fill="#F6ECEC"
        stroke="#7C1D1D"
        strokeWidth="1.7"
      />
    </svg>
  );
}

export function PartyHatSvg({ className = 'w-16 h-20' }: { className?: string }) {
  return (
    <svg viewBox="0 0 84 96" fill="none" aria-hidden="true" className={className}>
      <path
        d="M44 12L14 78C30 85 56 85 72 76L44 12Z"
        fill="#8E1818"
        stroke="#4A0E0E"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M36 30L54 37M27 50L63 59M19 69L69 74"
        stroke="#3C0909"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      <circle cx="44" cy="11" r="6.8" fill="#6E1111" stroke="#3C0909" strokeWidth="1.5" />
      <circle cx="42" cy="9" r="2" fill="#FAF6F0" fillOpacity="0.35" />
      <path
        d="M14 78C19 83 25 79 29 82C33 85 38 80 43 83C48 86 53 81 58 83C63 85 68 80 72 76"
        stroke="#4A0E0E"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function DiscoBallSvg({ className = 'w-24 h-28' }: { className?: string }) {
  return (
    <svg viewBox="0 0 110 130" fill="none" aria-hidden="true" className={className}>
      <line x1="55" y1="0" x2="55" y2="26" stroke="#7C1D1D" strokeWidth="1.8" />
      <circle cx="55" cy="68" r="40" fill="#FAF6F0" stroke="#7C1D1D" strokeWidth="2" />
      <path d="M19 52C36 58 74 58 91 52" stroke="#7C1D1D" strokeWidth="1.4" />
      <path d="M15 68C36 74 74 74 95 68" stroke="#7C1D1D" strokeWidth="1.4" />
      <path d="M20 84C38 90 72 90 90 84" stroke="#7C1D1D" strokeWidth="1.4" />
      <path d="M28 38C42 43 68 43 82 38" stroke="#7C1D1D" strokeWidth="1.4" />
      <path d="M29 98C43 102 67 102 81 98" stroke="#7C1D1D" strokeWidth="1.4" />
      <ellipse cx="55" cy="68" rx="14" ry="40" stroke="#7C1D1D" strokeWidth="1.4" />
      <ellipse cx="55" cy="68" rx="28" ry="40" stroke="#7C1D1D" strokeWidth="1.4" />
      <line x1="55" y1="28" x2="55" y2="108" stroke="#7C1D1D" strokeWidth="1.4" />
      <rect x="42" y="54" width="11" height="10" fill="#7C1D1D" fillOpacity="0.8" rx="1" />
      <rect x="69" y="53" width="10" height="11" fill="#7C1D1D" fillOpacity="0.68" rx="1" />
      <rect x="29" y="69" width="11" height="10" fill="#7C1D1D" fillOpacity="0.72" rx="1" />
      <rect x="56" y="70" width="11" height="11" fill="#7C1D1D" fillOpacity="0.82" rx="1" />
      <rect x="42" y="85" width="11" height="9" fill="#7C1D1D" fillOpacity="0.6" rx="1" />
      <path
        d="M12 36L14 42L20 44L14 46L12 52L10 46L4 44L10 42Z"
        fill="#FAF6F0"
        stroke="#7C1D1D"
        strokeWidth="1.3"
      />
      <path
        d="M98 86L99.5 90.5L104 92L99.5 93.5L98 98L96.5 93.5L92 92L96.5 90.5Z"
        fill="#FAF6F0"
        stroke="#7C1D1D"
        strokeWidth="1.3"
      />
    </svg>
  );
}

/**
 * Exact hand-sketched vintage 2-tier birthday cake matching reference screenshot 2:
 * - Footed cream-white cake stand (#FAF6F0) with bold dark crimson (#7C1D1D) outline
 * - Two stacked cream-white cake tiers (#FAF6F0) with sketchy #7C1D1D outlines & shading lines
 * - Thick wavy dripping white icing along top edges of both tiers
 * - Delicate thin red ribbon bow tied right in the center of the upper tier
 * - Two tall, thin, striped hand-drawn birthday candles on top with small flickering flames
 */
export function CakeWithCandlesSvg({ className = 'w-60 h-52' }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 226" fill="none" aria-hidden="true" className={className}>
      {/* Two flickering flames */}
      <path
        d="M112 10C112 10 117 17.5 117 22C117 25.2 114.8 27.2 112 27.2C109.2 27.2 107 25.2 107 22C107 17.5 112 10 112 10Z"
        fill="#F4C150"
        stroke="#7C1D1D"
        strokeWidth="1.5"
      />
      <path
        d="M148 9C148 9 153 16.5 153 21C153 24.2 150.8 26.2 148 26.2C145.2 26.2 143 24.2 143 21C143 16.5 148 9 148 9Z"
        fill="#F4C150"
        stroke="#7C1D1D"
        strokeWidth="1.5"
      />

      {/* Wicks */}
      <line x1="112" y1="27" x2="112" y2="31" stroke="#7C1D1D" strokeWidth="1.4" />
      <line x1="148" y1="26" x2="148" y2="30" stroke="#7C1D1D" strokeWidth="1.4" />

      {/* Left tall thin striped candle */}
      <g transform="rotate(-3 112 49)">
        <rect
          x="108.5"
          y="31"
          width="7"
          height="36"
          rx="1.5"
          fill="#FAF6F0"
          stroke="#7C1D1D"
          strokeWidth="1.8"
        />
        <path
          d="M108.5 38L115.5 42M108.5 46L115.5 50M108.5 54L115.5 58M108.5 62L115.5 65"
          stroke="#7C1D1D"
          strokeWidth="1.5"
        />
      </g>

      {/* Right tall thin striped candle */}
      <g transform="rotate(4 148 48)">
        <rect
          x="144.5"
          y="30"
          width="7"
          height="37"
          rx="1.5"
          fill="#FAF6F0"
          stroke="#7C1D1D"
          strokeWidth="1.8"
        />
        <path
          d="M144.5 37L151.5 41M144.5 45L151.5 49M144.5 53L151.5 57M144.5 61L151.5 65"
          stroke="#7C1D1D"
          strokeWidth="1.5"
        />
      </g>

      {/* Upper Cake Tier Body */}
      <path
        d="M78 72C78 65 92 61 130 61C168 61 182 65 182 72V106C182 110 158 113 130 113C102 113 78 110 78 106V72Z"
        fill="#FAF6F0"
        stroke="#7C1D1D"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Sketchy shading lines on upper tier */}
      <path d="M84 98H96M164 98H176M84 104H104M156 104H176" stroke="#7C1D1D" strokeOpacity="0.45" strokeWidth="1.2" strokeLinecap="round" />

      {/* Thick wavy dripping white icing along top edge of upper tier */}
      <path
        d="M78 72C78 65 92 61 130 61C168 61 182 65 182 72V82C177 89 170 76 164 85C158 94 150 77 143 87C137 95 130 78 123 87C116 95 109 77 102 86C96 94 87 77 82 85C79 89 78 84 78 82V72Z"
        fill="#FFFFFF"
        stroke="#7C1D1D"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Top surface contour & icing fold shading */}
      <ellipse cx="130" cy="67" rx="46" ry="5.5" fill="none" stroke="#7C1D1D" strokeOpacity="0.45" strokeWidth="1.2" />
      <path d="M88 73V80M105 75V82M154 75V82M172 73V79" stroke="#7C1D1D" strokeOpacity="0.4" strokeWidth="1.1" strokeLinecap="round" />

      {/* Delicate Thin Red Ribbon Bow tied right in the center of the upper tier */}
      <path
        d="M128 96C116 86 102 88 102 97C102 104 117 102 127 98"
        stroke="#B91C1C"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M132 96C144 86 158 88 158 97C158 104 143 102 133 98"
        stroke="#B91C1C"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Delicate ribbon tails draping down */}
      <path
        d="M128 99C123 111 120 125 121 139"
        stroke="#B91C1C"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M132 99C137 111 140 125 139 138"
        stroke="#B91C1C"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="130" cy="97" r="3" fill="#FAF6F0" stroke="#B91C1C" strokeWidth="1.7" />

      {/* Lower Cake Tier Body */}
      <path
        d="M46 115C46 108 72 105 130 105C188 105 214 108 214 115V166C214 172 178 176 130 176C82 176 46 172 46 166V115Z"
        fill="#FAF6F0"
        stroke="#7C1D1D"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />

      {/* Horizontal sketchy cake layer & shading lines across lower tier */}
      <path d="M51 146C85 150 175 150 209 146" stroke="#7C1D1D" strokeOpacity="0.6" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M51 154C85 158 175 158 209 154" stroke="#7C1D1D" strokeOpacity="0.6" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M51 162C85 166 175 166 209 162" stroke="#7C1D1D" strokeOpacity="0.55" strokeWidth="1.2" strokeLinecap="round" />
      {/* Vertical edge shading hatch marks */}
      <path d="M53 139V165M59 142V166M201 142V166M207 139V165" stroke="#7C1D1D" strokeOpacity="0.35" strokeWidth="1.1" strokeLinecap="round" />

      {/* Thick wavy dripping white icing frosting along top edge of lower tier */}
      <path
        d="M46 115C46 109 62 106 78 106C82 110 105 113 130 113C155 113 178 110 182 106C198 106 214 109 214 115V125C208 135 198 119 190 130C181 141 171 120 161 132C151 143 141 121 130 133C119 143 109 121 99 132C89 142 79 120 70 130C62 138 52 121 46 126V115Z"
        fill="#FFFFFF"
        stroke="#7C1D1D"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path d="M58 117V125M77 118V126M183 118V126M202 117V124" stroke="#7C1D1D" strokeOpacity="0.4" strokeWidth="1.1" strokeLinecap="round" />

      {/* Footed cream-white cake stand (#FAF6F0) with bold #7C1D1D outline */}
      <ellipse
        cx="130"
        cy="176"
        rx="94"
        ry="9"
        fill="#FAF6F0"
        stroke="#7C1D1D"
        strokeWidth="2.3"
      />
      <path
        d="M44 178C72 186 188 186 216 178"
        stroke="#7C1D1D"
        strokeOpacity="0.45"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      {/* Pedestal stem */}
      <path
        d="M116 185C115 197 109 208 98 214H162C151 208 145 197 144 185Z"
        fill="#FAF6F0"
        stroke="#7C1D1D"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <ellipse
        cx="130"
        cy="215"
        rx="40"
        ry="5.5"
        fill="#FAF6F0"
        stroke="#7C1D1D"
        strokeWidth="2.3"
      />
      {/* Pedestal shading strokes */}
      <path d="M121 190C119 199 115 206 109 211" stroke="#7C1D1D" strokeOpacity="0.4" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Loose hand-drawn crimson wavy/loopy doodle border frame (#7C1D1D).
 */
export function ScallopedPhotoFrame({
  children,
  variant = 'square',
  className = '',
}: {
  children: ReactNode;
  variant?: 'square' | 'rounded';
  className?: string;
}) {
  const pathData =
    variant === 'square'
      ? 'M 14 14 Q 25 2 37 14 Q 49 2 61 14 Q 73 2 85 14 Q 97 2 109 14 Q 121 2 133 14 Q 145 2 157 14 Q 169 2 181 14 Q 193 2 205 14 Q 217 2 227 15 Q 238 27 227 39 Q 238 51 227 63 Q 238 75 227 87 Q 238 99 227 111 Q 238 123 227 135 Q 238 147 227 159 Q 238 171 227 183 Q 238 195 227 207 Q 238 219 226 227 Q 214 238 202 227 Q 190 238 178 227 Q 166 238 154 227 Q 142 238 130 227 Q 118 238 106 227 Q 94 238 82 227 Q 70 238 58 227 Q 46 238 34 227 Q 22 238 14 226 Q 2 214 13 202 Q 2 190 13 178 Q 2 166 13 154 Q 2 142 13 130 Q 2 118 13 106 Q 2 94 13 82 Q 2 70 13 58 Q 2 46 13 34 Q 2 22 14 14 Z'
      : 'M 18 52 C 18 18, 60 8, 120 12 C 180 16, 222 20, 222 56 C 228 84, 214 108, 222 136 C 228 164, 218 196, 210 218 C 194 234, 152 226, 120 228 C 88 230, 44 234, 28 216 C 18 194, 14 164, 20 136 C 26 108, 12 82, 18 52 Z';

  return (
    <div className={`relative inline-block p-3.5 ${className}`}>
      <div
        className={`relative z-10 overflow-hidden bg-[#FAF6F0] shadow-xs ${
          variant === 'rounded'
            ? 'rounded-t-[44%] rounded-b-[20px]'
            : 'rounded-[2px]'
        }`}
      >
        {children}
      </div>

      <svg
        viewBox="0 0 240 240"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full z-20"
      >
        <path
          d={pathData}
          fill="none"
          stroke="#7C1D1D"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

/**
 * Hand-drawn crimson sketchy double-oval for the Save The Date calendar D-day.
 */
export function SketchyOvalSvg({ className = 'w-14 h-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 64" fill="none" aria-hidden="true" className={className}>
      <path
        d="M42 8C22 7 7 19 8 33C9 47 24 56 44 55C63 54 74 42 73 29C72 17 57 9 38 10"
        stroke="#7C1D1D"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M46 11C27 10 11 20 12 34C13 46 29 53 47 52C62 51 70 40 69 29"
        stroke="#7C1D1D"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.75"
      />
    </svg>
  );
}

/**
 * Giant textured crayon/chalk-style crimson number (#7C1D1D) fully visible behind the shoulders.
 */
export function BalloonNumberDisplay({ value }: { value: string }) {
  const uid = useId().replace(/:/g, '');
  const filterId = `crayon-chalk-${uid}`;
  const fontSize = value.length > 2 ? 122 : 178;

  return (
    <div
      aria-hidden="true"
      className="select-none pointer-events-none flex items-center justify-center overflow-visible"
    >
      <svg
        viewBox="0 0 360 220"
        className="w-[330px] sm:w-[360px] h-[205px] overflow-visible"
      >
        <defs>
          <filter id={filterId} x="-15%" y="-15%" width="130%" height="130%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.72"
              numOctaves="4"
              seed="11"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="4"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>

        <g filter={`url(#${filterId})`} transform="rotate(-3.5 180 110)">
          <text
            x="184"
            y="168"
            textAnchor="middle"
            fill="#561111"
            fillOpacity="0.38"
            fontFamily="'Permanent Marker', 'Noto Sans Armenian', cursive, sans-serif"
            fontWeight="700"
            fontSize={fontSize}
            letterSpacing="6"
          >
            {value}
          </text>

          <text
            x="180"
            y="164"
            textAnchor="middle"
            fill="#9B2323"
            stroke="#7C1D1D"
            strokeWidth="5.5"
            strokeLinejoin="round"
            fontFamily="'Permanent Marker', 'Noto Sans Armenian', cursive, sans-serif"
            fontWeight="700"
            fontSize={fontSize}
            letterSpacing="6"
          >
            {value}
          </text>

          <text
            x="178"
            y="162"
            textAnchor="middle"
            fill="none"
            stroke="#FAF6F0"
            strokeOpacity="0.34"
            strokeWidth="2.5"
            strokeDasharray="6 5"
            fontFamily="'Permanent Marker', 'Noto Sans Armenian', cursive, sans-serif"
            fontWeight="700"
            fontSize={fontSize}
            letterSpacing="6"
          >
            {value}
          </text>
        </g>
      </svg>
    </div>
  );
}
