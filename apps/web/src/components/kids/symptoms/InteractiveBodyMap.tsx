'use client';

import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import type { BodyRegion } from '@mynaga/shared';

interface InteractiveBodyMapProps {
    selectedRegions: BodyRegion[];
    onRegionSelect: (region: BodyRegion) => void;
    size?: 'sm' | 'md' | 'lg';
}

interface BodyRegionConfig {
    id: BodyRegion;
    path: string;
    center: { x: number; y: number };
}

const bodyRegions: BodyRegionConfig[] = [
    {
        id: 'head',
        path: 'M100 15 C130 15 145 35 145 60 C145 85 130 100 100 100 C70 100 55 85 55 60 C55 35 70 15 100 15',
        center: { x: 100, y: 55 },
    },
    {
        id: 'throat',
        path: 'M85 100 L115 100 L115 125 L85 125 Z',
        center: { x: 100, y: 112 },
    },
    {
        id: 'chest',
        path: 'M60 125 L140 125 L145 180 L55 180 Z',
        center: { x: 100, y: 152 },
    },
    {
        id: 'tummy',
        path: 'M55 180 L145 180 L140 250 L60 250 Z',
        center: { x: 100, y: 215 },
    },
    {
        id: 'arms',
        path: 'M55 125 L30 130 L20 200 L35 205 L45 150 L55 180 Z M145 125 L170 130 L180 200 L165 205 L155 150 L145 180 Z',
        center: { x: 25, y: 165 },
    },
    {
        id: 'legs',
        path: 'M60 250 L80 250 L85 350 L60 350 Z M120 250 L140 250 L140 350 L115 350 Z',
        center: { x: 100, y: 300 },
    },
    {
        id: 'back',
        // Back is represented by a small icon indicator
        path: 'M100 370 L85 385 L100 400 L115 385 Z',
        center: { x: 100, y: 385 },
    },
];

export function InteractiveBodyMap({
    selectedRegions,
    onRegionSelect,
    size = 'md',
}: InteractiveBodyMapProps) {
    const { language } = useLanguage();
    const [hoveredRegion, setHoveredRegion] = useState<BodyRegion | null>(null);

    const sizeClasses = {
        sm: 'w-48 h-72',
        md: 'w-64 h-96',
        lg: 'w-80 h-[450px]',
    };

    const getRegionLabel = (region: BodyRegion): string => {
        const labels: Record<string, Record<BodyRegion, string>> = {
            en: {
                head: 'Head',
                throat: 'Throat',
                chest: 'Chest',
                tummy: 'Tummy',
                arms: 'Arms',
                legs: 'Legs',
                skin: 'Skin',
                back: 'Back',
            },
            fil: {
                head: 'Ulo',
                throat: 'Lalamunan',
                chest: 'Dibdib',
                tummy: 'Tiyan',
                arms: 'Braso',
                legs: 'Binti',
                skin: 'Balat',
                back: 'Likod',
            },
            bcl: {
                head: 'Payo',
                throat: 'Liog',
                chest: 'Daghan',
                tummy: 'Tulak',
                arms: 'Takyag',
                legs: 'Bitis',
                skin: 'Kublit',
                back: 'Likod',
            },
        };
        return labels[language]?.[region] || labels.en[region];
    };

    const isSelected = (region: BodyRegion) => selectedRegions.includes(region);
    const isHovered = (region: BodyRegion) => hoveredRegion === region;

    return (
        <div className="flex flex-col items-center gap-4">
            {/* Title */}
            <h3 className="text-lg font-bold text-kids-text">
                {language === 'fil'
                    ? 'Saan masakit?'
                    : language === 'bcl'
                    ? 'Haen an masakit?'
                    : 'Where does it hurt?'}
            </h3>

            <p className="text-sm text-kids-textLight">
                {language === 'fil'
                    ? '(I-tap ang parte ng katawan)'
                    : language === 'bcl'
                    ? '(I-tap an parte kan hawak)'
                    : '(Tap the body part)'}
            </p>

            {/* Body Map SVG */}
            <div className={`${sizeClasses[size]} relative`}>
                <svg
                    viewBox="0 0 200 420"
                    className="w-full h-full"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    {/* Background body outline */}
                    <ellipse cx="100" cy="60" rx="40" ry="45" fill="#FFE4C4" stroke="#DEB887" strokeWidth="2" />
                    <rect x="70" y="100" width="60" height="25" fill="#FFE4C4" stroke="#DEB887" strokeWidth="2" />
                    <path d="M55 125 L145 125 L150 250 L50 250 Z" fill="#FFE4C4" stroke="#DEB887" strokeWidth="2" />
                    <rect x="60" y="250" width="25" height="100" fill="#FFE4C4" stroke="#DEB887" strokeWidth="2" rx="5" />
                    <rect x="115" y="250" width="25" height="100" fill="#FFE4C4" stroke="#DEB887" strokeWidth="2" rx="5" />
                    <path d="M55 125 L25 135 L15 210 L30 215 L40 145 L55 145" fill="#FFE4C4" stroke="#DEB887" strokeWidth="2" />
                    <path d="M145 125 L175 135 L185 210 L170 215 L160 145 L145 145" fill="#FFE4C4" stroke="#DEB887" strokeWidth="2" />

                    {/* Clickable regions */}
                    {bodyRegions.map((region) => (
                        <g key={region.id}>
                            {/* Invisible hitbox */}
                            <path
                                d={region.path}
                                fill={
                                    isSelected(region.id)
                                        ? 'rgba(255, 107, 107, 0.5)'
                                        : isHovered(region.id)
                                        ? 'rgba(255, 179, 71, 0.3)'
                                        : 'transparent'
                                }
                                stroke={
                                    isSelected(region.id)
                                        ? '#FF6B6B'
                                        : isHovered(region.id)
                                        ? '#FFB347'
                                        : 'transparent'
                                }
                                strokeWidth="3"
                                className="cursor-pointer transition-all duration-200"
                                onClick={() => onRegionSelect(region.id)}
                                onMouseEnter={() => setHoveredRegion(region.id)}
                                onMouseLeave={() => setHoveredRegion(null)}
                            />

                            {/* Selection indicator */}
                            {isSelected(region.id) && (
                                <circle
                                    cx={region.center.x}
                                    cy={region.center.y}
                                    r="12"
                                    fill="#FF6B6B"
                                    className="animate-pulse"
                                />
                            )}
                        </g>
                    ))}

                    {/* Face features */}
                    <circle cx="88" cy="55" r="5" fill="#4A3728" />
                    <circle cx="112" cy="55" r="5" fill="#4A3728" />
                    <path d="M92 70 Q100 78 108 70" stroke="#4A3728" strokeWidth="2" fill="none" strokeLinecap="round" />

                    {/* Back indicator arrow */}
                    <g
                        className="cursor-pointer"
                        onClick={() => onRegionSelect('back')}
                        onMouseEnter={() => setHoveredRegion('back')}
                        onMouseLeave={() => setHoveredRegion(null)}
                    >
                        <circle
                            cx="100"
                            cy="385"
                            r="20"
                            fill={isSelected('back') ? '#FF6B6B' : isHovered('back') ? '#FFB347' : '#DDA0DD'}
                            className="transition-colors duration-200"
                        />
                        <text
                            x="100"
                            y="390"
                            textAnchor="middle"
                            fill="white"
                            fontSize="10"
                            fontWeight="bold"
                        >
                            {getRegionLabel('back')}
                        </text>
                    </g>
                </svg>
            </div>

            {/* Selected regions display */}
            {selectedRegions.length > 0 && (
                <div className="flex flex-wrap justify-center gap-2 mt-2">
                    {selectedRegions.map((region) => (
                        <span
                            key={region}
                            className="px-3 py-1 bg-kids-danger/20 text-kids-danger rounded-full text-sm font-medium flex items-center gap-1"
                        >
                            {getRegionLabel(region)}
                            <button
                                onClick={() => onRegionSelect(region)}
                                className="ml-1 hover:text-kids-danger/70"
                            >
                                ×
                            </button>
                        </span>
                    ))}
                </div>
            )}

            {/* Hover label */}
            {hoveredRegion && !selectedRegions.includes(hoveredRegion) && (
                <div className="text-sm text-kids-textLight">
                    {language === 'fil'
                        ? `I-tap para piliin ang ${getRegionLabel(hoveredRegion)}`
                        : language === 'bcl'
                        ? `I-tap para pilion an ${getRegionLabel(hoveredRegion)}`
                        : `Tap to select ${getRegionLabel(hoveredRegion)}`}
                </div>
            )}
        </div>
    );
}

export default InteractiveBodyMap;
