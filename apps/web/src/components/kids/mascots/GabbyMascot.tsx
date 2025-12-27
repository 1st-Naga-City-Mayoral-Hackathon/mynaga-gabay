'use client';

import { MascotState } from '@mynaga/shared';
import { MascotBase } from './MascotBase';

interface GabbyMascotProps {
    state?: MascotState;
    size?: 'sm' | 'md' | 'lg' | 'xl';
    className?: string;
}

/**
 * Gabby - The friendly carabao (water buffalo) with a nurse cap
 * A warm, patient, and caring mascot inspired by Filipino culture
 */
export function GabbyMascot({ state = 'idle', size = 'lg', className = '' }: GabbyMascotProps) {
    // Check if speaking (for mouth animation)
    const isSpeaking = state === 'speaking';

    return (
        <MascotBase state={state} size={size} className={className}>
            <svg
                viewBox="0 0 200 200"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-full drop-shadow-lg"
            >
                {/* Body/Face - Carabao shape */}
                <ellipse cx="100" cy="110" rx="65" ry="55" fill="#8B5A2B" />

                {/* Inner face (lighter) */}
                <ellipse cx="100" cy="115" rx="50" ry="40" fill="#A0704A" />

                {/* Snout */}
                <ellipse cx="100" cy="135" rx="30" ry="20" fill="#D4A574" />

                {/* Nostrils */}
                <ellipse cx="90" cy="138" rx="5" ry="4" fill="#6B4423" />
                <ellipse cx="110" cy="138" rx="5" ry="4" fill="#6B4423" />

                {/* Left Horn */}
                <path
                    d="M45 70 C30 50 35 30 55 35 C60 38 58 55 50 68"
                    fill="#D4A574"
                    stroke="#8B5A2B"
                    strokeWidth="2"
                />

                {/* Right Horn */}
                <path
                    d="M155 70 C170 50 165 30 145 35 C140 38 142 55 150 68"
                    fill="#D4A574"
                    stroke="#8B5A2B"
                    strokeWidth="2"
                />

                {/* Left Ear */}
                <ellipse cx="50" cy="90" rx="15" ry="10" fill="#8B5A2B" transform="rotate(-30 50 90)" />
                <ellipse cx="50" cy="90" rx="10" ry="6" fill="#D4A574" transform="rotate(-30 50 90)" />

                {/* Right Ear */}
                <ellipse cx="150" cy="90" rx="15" ry="10" fill="#8B5A2B" transform="rotate(30 150 90)" />
                <ellipse cx="150" cy="90" rx="10" ry="6" fill="#D4A574" transform="rotate(30 150 90)" />

                {/* Eyes */}
                <g>
                    {state === 'happy' ? (
                        <>
                            {/* Happy curved eyes */}
                            <path d="M70 95 Q80 85 90 95" stroke="#2D1B0E" strokeWidth="3" strokeLinecap="round" fill="none" />
                            <path d="M110 95 Q120 85 130 95" stroke="#2D1B0E" strokeWidth="3" strokeLinecap="round" fill="none" />
                        </>
                    ) : (
                        <>
                            {/* Left eye white */}
                            <ellipse cx="80" cy="95" rx="15" ry="12" fill="white" />
                            {/* Left pupil */}
                            <circle cx="82" cy="95" r="7" fill="#2D1B0E" />
                            {/* Left eye shine */}
                            <circle cx="85" cy="92" r="3" fill="white" />

                            {/* Right eye white */}
                            <ellipse cx="120" cy="95" rx="15" ry="12" fill="white" />
                            {/* Right pupil */}
                            <circle cx="118" cy="95" r="7" fill="#2D1B0E" />
                            {/* Right eye shine */}
                            <circle cx="121" cy="92" r="3" fill="white" />
                        </>
                    )}
                </g>

                {/* Eyebrows based on state */}
                {state === 'concerned' && (
                    <>
                        <path d="M65 82 L90 78" stroke="#5D3A1A" strokeWidth="3" strokeLinecap="round" />
                        <path d="M110 78 L135 82" stroke="#5D3A1A" strokeWidth="3" strokeLinecap="round" />
                    </>
                )}

                {/* Mouth - Animated when speaking */}
                <g className={isSpeaking ? 'animate-speak' : ''}>
                    {isSpeaking ? (
                        /* Speaking mouth - open oval */
                        <ellipse cx="100" cy="155" rx="12" ry="8" fill="#5D3A1A" className="animate-mouth" />
                    ) : (
                        <path
                            d={state === 'happy'
                                ? "M80 150 Q100 165 120 150"
                                : state === 'concerned'
                                ? "M85 155 Q100 150 115 155"
                                : "M85 150 Q100 158 115 150"
                            }
                            stroke="#5D3A1A"
                            strokeWidth="3"
                            strokeLinecap="round"
                            fill="none"
                        />
                    )}
                </g>

                {/* Nurse Cap */}
                <g>
                    {/* Cap base */}
                    <path
                        d="M60 55 L100 35 L140 55 L135 70 L65 70 Z"
                        fill="white"
                        stroke="#E8E8E8"
                        strokeWidth="1"
                    />
                    {/* Red cross */}
                    <rect x="93" y="42" width="14" height="3" fill="#FF6B6B" rx="1" />
                    <rect x="98" y="37" width="4" height="13" fill="#FF6B6B" rx="1" />
                    {/* Cap fold */}
                    <path
                        d="M65 70 L100 60 L135 70"
                        fill="none"
                        stroke="#E8E8E8"
                        strokeWidth="1"
                    />
                </g>

                {/* Blush circles when happy or speaking */}
                {(state === 'happy' || state === 'speaking') && (
                    <>
                        <ellipse cx="60" cy="110" rx="10" ry="6" fill="#FFB6C1" opacity="0.5" />
                        <ellipse cx="140" cy="110" rx="10" ry="6" fill="#FFB6C1" opacity="0.5" />
                    </>
                )}

                {/* Waving hand for waving state */}
                {state === 'waving' && (
                    <g className="origin-bottom-left animate-wave">
                        <path
                            d="M165 130 C175 120 180 110 175 100 C170 95 165 100 165 110 L165 130"
                            fill="#8B5A2B"
                            stroke="#6B4423"
                            strokeWidth="2"
                        />
                    </g>
                )}
            </svg>
        </MascotBase>
    );
}

export default GabbyMascot;
