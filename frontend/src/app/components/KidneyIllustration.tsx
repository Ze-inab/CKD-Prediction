import { motion } from 'motion/react';

interface KidneyIllustrationProps {
  riskLevel?: 'low' | 'medium' | 'high';
  isDarkMode?: boolean;
}

export function KidneyIllustration({ riskLevel = 'low', isDarkMode = false }: KidneyIllustrationProps) {
  const getKidneyColors = () => {
    // في الدارك مود، استخدم ألوان غامقة
    if (isDarkMode) {
      return {
        outer: '#2C5F6F',
        mid: '#3A7080',
        light: '#4A8090',
        veryLight: '#5A90A0',
        inner: '#1F4A57',
        dark: '#163A45',
        veryDark: '#0D2A33',
        accent: '#4A8090',
      };
    }

    // في اللايت مود، استخدم الألوان الأصلية حسب الـ riskLevel
    switch (riskLevel) {
      case 'low':
        return {
          outer: '#4A9FB5',
          mid: '#5FAFBD',
          light: '#7BC3CC',
          veryLight: '#A0D8DD',
          inner: '#2B7A8F',
          dark: '#1E5A6B',
          veryDark: '#134852',
          accent: '#8DD4DB',
        };
      case 'medium':
        return {
          outer: '#E07A3C',
          mid: '#F08D4A',
          light: '#F5A766',
          veryLight: '#FAC191',
          inner: '#C86830',
          dark: '#A85527',
          veryDark: '#8A441E',
          accent: '#FFCC99',
        };
      case 'high':
        return {
          outer: '#D84A4A',
          mid: '#E86060',
          light: '#F27878',
          veryLight: '#FFA0A0',
          inner: '#B83838',
          dark: '#982828',
          veryDark: '#7A1E1E',
          accent: '#FFB8B8',
        };
      default:
        return {
          outer: '#4A9FB5',
          mid: '#5FAFBD',
          light: '#7BC3CC',
          veryLight: '#A0D8DD',
          inner: '#2B7A8F',
          dark: '#1E5A6B',
          veryDark: '#134852',
          accent: '#8DD4DB',
        };
    }
  };

  const colors = getKidneyColors();

  return (
    <div className="relative w-full h-full flex items-center justify-center py-12">
      <motion.div
        initial={{ opacity: 0, scale: 0.85, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-md"
      >
        <svg viewBox="0 0 400 500" className="w-full h-auto drop-shadow-2xl" style={{ filter: 'drop-shadow(0 25px 50px rgba(0,0,0,0.3))' }}>
          <defs>
            {/* Main kidney body gradient - creates 3D roundness */}
            <radialGradient id="kidney-main" cx="35%" cy="30%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.6" />
              <stop offset="15%" stopColor={colors.veryLight} />
              <stop offset="35%" stopColor={colors.light} />
              <stop offset="55%" stopColor={colors.mid} />
              <stop offset="75%" stopColor={colors.outer} />
              <stop offset="100%" stopColor={colors.dark} />
            </radialGradient>

            {/* Inner cross-section gradient */}
            <radialGradient id="kidney-inner" cx="50%" cy="45%">
              <stop offset="0%" stopColor={colors.veryLight} stopOpacity="0.9" />
              <stop offset="30%" stopColor={colors.light} />
              <stop offset="60%" stopColor={colors.mid} />
              <stop offset="100%" stopColor={colors.inner} />
            </radialGradient>

            {/* Cortex (outer layer of cross-section) */}
            <linearGradient id="cortex-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={colors.light} />
              <stop offset="50%" stopColor={colors.mid} />
              <stop offset="100%" stopColor={colors.outer} />
            </linearGradient>

            {/* Medulla pyramids */}
            <radialGradient id="pyramid-grad" cx="40%" cy="40%">
              <stop offset="0%" stopColor={colors.mid} />
              <stop offset="60%" stopColor={colors.inner} />
              <stop offset="100%" stopColor={colors.dark} />
            </radialGradient>

            {/* Renal pelvis (central collecting area) */}
            <radialGradient id="pelvis-grad" cx="50%" cy="50%">
              <stop offset="0%" stopColor={colors.accent} stopOpacity="0.8" />
              <stop offset="50%" stopColor={colors.light} />
              <stop offset="100%" stopColor={colors.inner} />
            </radialGradient>

            {/* Ureter tube */}
            <linearGradient id="ureter-grad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={colors.mid} />
              <stop offset="50%" stopColor={colors.outer} />
              <stop offset="100%" stopColor={colors.dark} />
            </linearGradient>

            {/* Highlight/shine effect */}
            <radialGradient id="shine" cx="30%" cy="25%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.7" />
              <stop offset="30%" stopColor="#ffffff" stopOpacity="0.3" />
              <stop offset="60%" stopColor="#ffffff" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>

            {/* Shadow under kidney */}
            <radialGradient id="shadow-grad" cx="50%" cy="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.4" />
              <stop offset="50%" stopColor="#000000" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>

            {/* Soft glow filter */}
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>

            {/* Inner shadow for depth */}
            <filter id="inner-shadow">
              <feGaussianBlur in="SourceAlpha" stdDeviation="4"/>
              <feOffset dx="2" dy="3" result="offsetblur"/>
              <feFlood floodColor="#000000" floodOpacity="0.3"/>
              <feComposite in2="offsetblur" operator="in"/>
              <feMerge>
                <feMergeNode/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          {/* Shadow underneath kidney */}
          <motion.ellipse
            cx="200"
            cy="460"
            rx="130"
            ry="25"
            fill="url(#shadow-grad)"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.4 }}
          />

          {/* Main kidney body */}
          <motion.g
            initial={{ opacity: 0, scale: 0.85, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Main kidney bean shape - 3D appearance */}
            <path
              d="M 150 80
                 C 110 85, 75 110, 50 145
                 C 30 175, 20 215, 25 255
                 C 30 295, 50 335, 80 365
                 C 110 395, 145 410, 185 415
                 C 225 420, 265 410, 295 385
                 C 315 368, 328 345, 335 318
                 C 340 295, 340 270, 335 245
                 C 328 215, 310 188, 285 168
                 C 260 148, 230 135, 198 132
                 C 175 130, 155 135, 142 148
                 C 130 160, 125 178, 128 197
                 C 132 220, 145 240, 165 252
                 C 185 264, 210 268, 233 262
                 C 250 257, 265 245, 273 228
                 C 278 216, 279 202, 274 188
                 C 267 170, 252 155, 233 145
                 C 214 135, 190 132, 168 138
                 C 157 141, 151 148, 150 158
                 Z"
              fill="url(#kidney-main)"
              stroke={colors.dark}
              strokeWidth="1.5"
            />

            {/* Highlight shine on top */}
            <ellipse
              cx="180"
              cy="160"
              rx="70"
              ry="50"
              fill="url(#shine)"
              opacity="0.8"
            />

            {/* Cross-section cut showing internal anatomy */}
            <path
              d="M 200 132
                 C 230 135, 260 148, 285 168
                 C 310 188, 328 215, 335 245
                 C 340 270, 340 295, 335 318
                 C 328 345, 315 368, 295 385
                 C 265 410, 225 420, 200 420
                 L 200 380
                 C 210 378, 230 375, 250 365
                 C 270 355, 285 340, 295 320
                 C 302 305, 305 285, 305 265
                 C 305 245, 300 225, 290 208
                 C 280 190, 265 175, 245 165
                 C 230 158, 215 153, 200 152
                 Z"
              fill="url(#kidney-inner)"
              stroke={colors.inner}
              strokeWidth="1"
              filter="url(#inner-shadow)"
            />

            {/* Cortex (outer layer visible in cross-section) */}
            <path
              d="M 200 152
                 C 215 153, 230 158, 245 165
                 C 265 175, 280 190, 290 208
                 C 300 225, 305 245, 305 265
                 C 305 285, 302 305, 295 320
                 C 288 335, 277 348, 262 358
                 C 247 368, 230 373, 215 375
                 L 215 360
                 C 227 358, 240 353, 252 345
                 C 265 336, 275 323, 282 308
                 C 288 295, 290 280, 290 265
                 C 290 250, 287 235, 280 221
                 C 273 207, 263 195, 250 185
                 C 237 175, 222 168, 207 167
                 L 200 152
                 Z"
              fill="url(#cortex-grad)"
              opacity="0.8"
            />

            {/* Medulla pyramids - wedge shapes pointing inward */}
            {[
              { x: 215, y: 175, size: 20 },
              { x: 235, y: 210, size: 22 },
              { x: 250, y: 250, size: 24 },
              { x: 255, y: 290, size: 24 },
              { x: 245, y: 330, size: 22 },
              { x: 225, y: 365, size: 20 },
            ].map((pyr, i) => (
              <ellipse
                key={`pyramid-${i}`}
                cx={pyr.x}
                cy={pyr.y}
                rx={pyr.size}
                ry={pyr.size * 1.3}
                fill="url(#pyramid-grad)"
                opacity="0.7"
              />
            ))}

            {/* Renal pelvis - central collecting area */}
            <ellipse
              cx="230"
              cy="275"
              rx="35"
              ry="85"
              fill="url(#pelvis-grad)"
              opacity="0.85"
            />

            {/* Minor calyces - collection cups */}
            {[
              { cx: 225, cy: 195 },
              { cx: 235, cy: 230 },
              { cx: 240, cy: 275 },
              { cx: 235, cy: 320 },
              { cx: 225, cy: 355 },
            ].map((cal, i) => (
              <circle
                key={`calyx-${i}`}
                cx={cal.cx}
                cy={cal.cy}
                r="10"
                fill={colors.accent}
                opacity="0.6"
              />
            ))}

            {/* Ureter - drainage tube */}
            <motion.path
              d="M 200 415 Q 190 440, 185 470 Q 182 490, 180 510"
              stroke="url(#ureter-grad)"
              strokeWidth="18"
              fill="none"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1.5, delay: 0.8 }}
            />

            {/* Ureter inner highlight */}
            <motion.path
              d="M 197 418 Q 187 443, 182 473 Q 179 493, 177 510"
              stroke={colors.light}
              strokeWidth="7"
              fill="none"
              strokeLinecap="round"
              opacity="0.5"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.5, delay: 0.9 }}
            />

            {/* Detail lines on cortex for texture */}
            {[165, 180, 195, 210, 345, 360, 375].map((y, i) => (
              <line
                key={`detail-${i}`}
                x1="205"
                y1={y}
                x2="290"
                y2={y}
                stroke={colors.dark}
                strokeWidth="0.8"
                opacity="0.15"
              />
            ))}
          </motion.g>

          {/* Pulse/glow animation effect */}
          <motion.ellipse
            cx="200"
            cy="275"
            rx="145"
            ry="175"
            fill="none"
            stroke={colors.accent}
            strokeWidth="2"
            opacity="0.3"
            animate={{
              scale: [1, 1.08, 1],
              opacity: [0.3, 0.08, 0.3],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />

          {/* Floating particles around kidney */}
          {[
            { cx: 80, cy: 150, r: 3, delay: 0 },
            { cx: 320, cy: 180, r: 2.5, delay: 0.5 },
            { cx: 70, cy: 350, r: 2, delay: 1 },
            { cx: 310, cy: 380, r: 3, delay: 1.5 },
          ].map((particle, i) => (
            <motion.circle
              key={`particle-${i}`}
              cx={particle.cx}
              cy={particle.cy}
              r={particle.r}
              fill={colors.accent}
              opacity="0.4"
              animate={{
                y: [-5, 5, -5],
                opacity: [0.3, 0.6, 0.3],
              }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                delay: particle.delay,
                ease: 'easeInOut',
              }}
            />
          ))}
        </svg>
      </motion.div>
    </div>
  );
}
