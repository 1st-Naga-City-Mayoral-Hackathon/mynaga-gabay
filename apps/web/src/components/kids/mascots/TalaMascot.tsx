'use client';

import { MascotState } from '@mynaga/shared';
import { MascotBase } from './MascotBase';

interface TalaMascotProps {
    state?: MascotState;
    size?: 'sm' | 'md' | 'lg' | 'xl';
    className?: string;
}

/**
 * Tala - The magical star fairy
 * A gentle, magical, and soothing mascot for younger children
 * "Tala" means "star" in Filipino
 */
export function TalaMascot({ state = 'idle', size = 'lg', className = '' }: TalaMascotProps) {
    const isSpeaking = state === 'speaking';

    return (
        <MascotBase state={state} size={size} className={className}>
            <svg
                viewBox="0 0 200 200"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-full drop-shadow-lg"
            >
                {/* Outer glow */}
                <circle cx="100" cy="100" r="75" fill="url(#talaGlow)" opacity="0.3" />

                {/* Star body - main 5-pointed star */}
                <path
                    d="M100 25 L115 75 L170 75 L125 110 L140 165 L100 135 L60 165 L75 110 L30 75 L85 75 Z"
                    fill="url(#starGradient)"
                    stroke="#FFD700"
                    strokeWidth="2"
                />

                {/* Inner star shine */}
                <path
                    d="M100 45 L108 72 L140 72 L115 92 L123 125 L100 105 L77 125 L85 92 L60 72 L92 72 Z"
                    fill="#FFFACD"
                    opacity="0.7"
                />

                {/* Face area (circle in center) */}
                <circle cx="100" cy="95" r="35" fill="#FFF8DC" />

                {/* Eyes */}
                <g>
                    {state === 'happy' ? (
                        <>
                            {/* Happy curved eyes */}
                            <path
                                d="M85 90 Q90 85 95 90"
                                stroke="#4A3728"
                                strokeWidth="3"
                                strokeLinecap="round"
                                fill="none"
                            />
                            <path
                                d="M105 90 Q110 85 115 90"
                                stroke="#4A3728"
                                strokeWidth="3"
                                strokeLinecap="round"
                                fill="none"
                            />
                        </>
                    ) : (
                        <>
                            {/* Normal sparkly eyes */}
                            <circle cx="88" cy="90" r="8" fill="#4A3728" />
                            <circle cx="112" cy="90" r="8" fill="#4A3728" />
                            {/* Eye sparkles */}
                            <circle cx="90" cy="88" r="3" fill="white" />
                            <circle cx="114" cy="88" r="3" fill="white" />
                            <circle cx="86" cy="92" r="1.5" fill="white" />
                            <circle cx="110" cy="92" r="1.5" fill="white" />
                        </>
                    )}
                </g>

                {/* Rosy cheeks */}
                <ellipse cx="75" cy="100" rx="8" ry="5" fill="#FFB6C1" opacity="0.6" />
                <ellipse cx="125" cy="100" rx="8" ry="5" fill="#FFB6C1" opacity="0.6" />

                {/* Mouth - Animated when speaking */}
                <g className={isSpeaking ? 'animate-speak' : ''}>
                    {isSpeaking ? (
                        /* Speaking mouth - animated open/close */
                        <ellipse cx="100" cy="110" rx="8" ry="6" fill="#FF69B4" className="animate-mouth" />
                    ) : (
                        <path
                            d={state === 'happy'
                                ? "M92 108 Q100 118 108 108"
                                : state === 'concerned'
                                ? "M95 110 Q100 108 105 110"
                                : "M95 108 Q100 114 105 108"
                            }
                            stroke="#FF69B4"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            fill="none"
                        />
                    )}
                </g>

                {/* Magic wand */}
                <g transform="translate(140, 130) rotate(-30)">
                    {/* Wand stick */}
                    <rect x="0" y="0" width="5" height="40" fill="#E6E6FA" rx="2" />
                    {/* Wand star tip */}
                    <path
                        d="M2.5 -15 L5 -5 L12 -5 L7 2 L10 12 L2.5 6 L-5 12 L-2 2 L-7 -5 L0 -5 Z"
                        fill="#FF69B4"
                        stroke="#FFD700"
                        strokeWidth="1"
                    />
                </g>

                {/* Sparkles around (animated) */}
                <g className="animate-sparkle">
                    <path d="M45 50 L48 55 L53 55 L49 58 L51 63 L45 60 L39 63 L41 58 L37 55 L42 55 Z" fill="#FFD700" />
                </g>
                <g className="animate-sparkle" style={{ animationDelay: '0.3s' }}>
                    <path d="M155 45 L157 49 L161 49 L158 52 L160 56 L155 53 L150 56 L152 52 L149 49 L153 49 Z" fill="#FF69B4" />
                </g>
                <g className="animate-sparkle" style={{ animationDelay: '0.6s' }}>
                    <path d="M50 140 L52 143 L55 143 L53 146 L54 149 L50 147 L46 149 L47 146 L45 143 L48 143 Z" fill="#87CEEB" />
                </g>
                <g className="animate-sparkle" style={{ animationDelay: '0.9s' }}>
                    <path d="M150 135 L152 138 L155 138 L153 141 L154 144 L150 142 L146 144 L147 141 L145 138 L148 138 Z" fill="#DDA0DD" />
                </g>

                {/* Wings (fairy wings) */}
                <g opacity="0.7">
                    {/* Left wing */}
                    <path
                        d="M65 90 Q40 70 45 100 Q40 130 65 110"
                        fill="url(#wingGradient)"
                        stroke="#E6E6FA"
                        strokeWidth="1"
                    />
                    {/* Right wing */}
                    <path
                        d="M135 90 Q160 70 155 100 Q160 130 135 110"
                        fill="url(#wingGradient)"
                        stroke="#E6E6FA"
                        strokeWidth="1"
                    />
                </g>

                {/* Gradients */}
                <defs>
                    <radialGradient id="talaGlow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#FFD700" />
                        <stop offset="100%" stopColor="#FFD700" stopOpacity="0" />
                    </radialGradient>
                    <linearGradient id="starGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#FFD700" />
                        <stop offset="50%" stopColor="#FFF8DC" />
                        <stop offset="100%" stopColor="#FFD700" />
                    </linearGradient>
                    <linearGradient id="wingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#E6E6FA" />
                        <stop offset="50%" stopColor="#FFB6C1" />
                        <stop offset="100%" stopColor="#E6E6FA" />
                    </linearGradient>
                </defs>
            </svg>
        </MascotBase>
    );
}

export default TalaMascot;
