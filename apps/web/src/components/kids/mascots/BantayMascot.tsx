'use client';

import { MascotState } from '@mynaga/shared';
import { MascotBase } from './MascotBase';

interface BantayMascotProps {
    state?: MascotState;
    size?: 'sm' | 'md' | 'lg' | 'xl';
    className?: string;
}

/**
 * Bantay - The wise owl doctor
 * A knowledgeable, calm, and scholarly mascot for older children
 * "Bantay" means "guard/watch" in Filipino
 */
export function BantayMascot({ state = 'idle', size = 'lg', className = '' }: BantayMascotProps) {
    const isSpeaking = state === 'speaking';

    return (
        <MascotBase state={state} size={size} className={className}>
            <svg
                viewBox="0 0 200 200"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-full drop-shadow-lg"
            >
                {/* Body */}
                <ellipse cx="100" cy="140" rx="45" ry="40" fill="#8B7355" />

                {/* Body pattern (chest) */}
                <ellipse cx="100" cy="145" rx="30" ry="30" fill="#D4C4A8" />
                {/* Feather pattern lines */}
                <path d="M80 135 Q100 140 120 135" stroke="#8B7355" strokeWidth="1" fill="none" />
                <path d="M85 145 Q100 150 115 145" stroke="#8B7355" strokeWidth="1" fill="none" />
                <path d="M88 155 Q100 160 112 155" stroke="#8B7355" strokeWidth="1" fill="none" />

                {/* Head */}
                <circle cx="100" cy="80" r="50" fill="#4A3728" />

                {/* Face disc (owl face shape) */}
                <ellipse cx="100" cy="85" rx="40" ry="38" fill="#8B7355" />

                {/* Inner face */}
                <ellipse cx="100" cy="88" rx="32" ry="30" fill="#D4C4A8" />

                {/* Ear tufts */}
                <path d="M55 45 L65 70 L50 65 Z" fill="#4A3728" />
                <path d="M145 45 L135 70 L150 65 Z" fill="#4A3728" />
                {/* Tuft highlights */}
                <path d="M58 50 L65 68" stroke="#8B7355" strokeWidth="2" />
                <path d="M142 50 L135 68" stroke="#8B7355" strokeWidth="2" />

                {/* Eyes - large owl eyes with glasses */}
                <g>
                    {/* Glasses frame */}
                    <circle cx="78" cy="85" r="22" fill="none" stroke="#4169E1" strokeWidth="3" />
                    <circle cx="122" cy="85" r="22" fill="none" stroke="#4169E1" strokeWidth="3" />
                    {/* Bridge */}
                    <path d="M100 85 L100 85" stroke="#4169E1" strokeWidth="3" />
                    <line x1="100" y1="82" x2="100" y2="88" stroke="#4169E1" strokeWidth="3" />

                    {/* Eye whites */}
                    <circle cx="78" cy="85" r="18" fill="white" />
                    <circle cx="122" cy="85" r="18" fill="white" />

                    {state === 'happy' ? (
                        <>
                            {/* Happy curved eyes */}
                            <path
                                d="M68 85 Q78 75 88 85"
                                stroke="#4A3728"
                                strokeWidth="4"
                                strokeLinecap="round"
                                fill="none"
                            />
                            <path
                                d="M112 85 Q122 75 132 85"
                                stroke="#4A3728"
                                strokeWidth="4"
                                strokeLinecap="round"
                                fill="none"
                            />
                        </>
                    ) : (
                        <>
                            {/* Pupils */}
                            <circle
                                cx={state === 'thinking' ? 76 : 78}
                                cy={state === 'thinking' ? 82 : 85}
                                r="10"
                                fill="#4A3728"
                            />
                            <circle
                                cx={state === 'thinking' ? 120 : 122}
                                cy={state === 'thinking' ? 82 : 85}
                                r="10"
                                fill="#4A3728"
                            />
                            {/* Eye shine */}
                            <circle cx="82" cy="82" r="4" fill="white" />
                            <circle cx="126" cy="82" r="4" fill="white" />
                        </>
                    )}
                </g>

                {/* Eyebrows for expressions */}
                {state === 'concerned' && (
                    <>
                        <path d="M60 68 L90 72" stroke="#4A3728" strokeWidth="3" strokeLinecap="round" />
                        <path d="M110 72 L140 68" stroke="#4A3728" strokeWidth="3" strokeLinecap="round" />
                    </>
                )}
                {state === 'thinking' && (
                    <path d="M60 70 L90 68" stroke="#4A3728" strokeWidth="3" strokeLinecap="round" />
                )}

                {/* Beak - Animated when speaking */}
                <g className={isSpeaking ? 'animate-speak' : ''}>
                    {isSpeaking ? (
                        /* Speaking beak - opens and closes */
                        <>
                            <path
                                d="M100 100 L92 110 L100 108 L108 110 Z"
                                fill="#FFB347"
                                stroke="#E5942E"
                                strokeWidth="1"
                            />
                            <path
                                d="M100 108 L92 118 L100 125 L108 118 Z"
                                fill="#FFB347"
                                stroke="#E5942E"
                                strokeWidth="1"
                                className="animate-beak"
                            />
                        </>
                    ) : (
                        <path
                            d="M100 100 L92 115 L100 120 L108 115 Z"
                            fill="#FFB347"
                            stroke="#E5942E"
                            strokeWidth="1"
                        />
                    )}
                </g>

                {/* Doctor cap */}
                <g>
                    {/* Cap base */}
                    <ellipse cx="100" cy="40" rx="35" ry="12" fill="white" />
                    {/* Cap top */}
                    <path
                        d="M65 40 Q65 25 100 20 Q135 25 135 40"
                        fill="white"
                        stroke="#E8E8E8"
                        strokeWidth="1"
                    />
                    {/* Head mirror */}
                    <circle cx="100" cy="35" r="10" fill="#87CEEB" stroke="#4169E1" strokeWidth="2" />
                    <ellipse cx="97" cy="33" rx="4" ry="3" fill="white" opacity="0.7" />
                </g>

                {/* Wings (folded) */}
                <path
                    d="M55 100 Q40 120 45 150 Q50 155 55 145 Q55 125 55 100"
                    fill="#4A3728"
                />
                <path
                    d="M145 100 Q160 120 155 150 Q150 155 145 145 Q145 125 145 100"
                    fill="#4A3728"
                />

                {/* Feet */}
                <g fill="#FFB347" stroke="#E5942E" strokeWidth="1">
                    <path d="M80 175 L70 185 L75 185 L80 180 L85 185 L90 185 L80 175" />
                    <path d="M120 175 L110 185 L115 185 L120 180 L125 185 L130 185 L120 175" />
                </g>

                {/* Stethoscope */}
                <g>
                    {/* Tube */}
                    <path
                        d="M85 140 Q70 150 75 170 Q78 180 90 175"
                        fill="none"
                        stroke="#4A4A4A"
                        strokeWidth="3"
                    />
                    <path
                        d="M115 140 Q130 150 125 170 Q122 180 110 175"
                        fill="none"
                        stroke="#4A4A4A"
                        strokeWidth="3"
                    />
                    {/* Ear pieces */}
                    <circle cx="85" cy="140" r="4" fill="#4A4A4A" />
                    <circle cx="115" cy="140" r="4" fill="#4A4A4A" />
                    {/* Chest piece */}
                    <circle cx="100" cy="175" r="8" fill="#4169E1" stroke="#2D4A8C" strokeWidth="2" />
                    <circle cx="100" cy="175" r="4" fill="#87CEEB" />
                </g>

                {/* Waving wing for waving state */}
                {state === 'waving' && (
                    <g className="origin-bottom-left animate-wave">
                        <path
                            d="M145 100 Q175 80 170 110 Q165 130 145 120"
                            fill="#4A3728"
                            stroke="#3A2718"
                            strokeWidth="1"
                        />
                    </g>
                )}
            </svg>
        </MascotBase>
    );
}

export default BantayMascot;
