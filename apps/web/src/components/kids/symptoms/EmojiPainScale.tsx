'use client';

import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useChildMode } from '@/contexts/ChildModeContext';

interface EmojiPainScaleProps {
    value?: number;
    onChange: (value: number) => void;
    size?: 'sm' | 'md' | 'lg';
}

interface PainLevel {
    level: number;
    emoji: string;
    color: string;
    bgColor: string;
}

const painLevels: PainLevel[] = [
    { level: 1, emoji: '😊', color: 'text-green-600', bgColor: 'bg-green-100 hover:bg-green-200 border-green-300' },
    { level: 2, emoji: '🙂', color: 'text-lime-600', bgColor: 'bg-lime-100 hover:bg-lime-200 border-lime-300' },
    { level: 3, emoji: '😐', color: 'text-yellow-600', bgColor: 'bg-yellow-100 hover:bg-yellow-200 border-yellow-300' },
    { level: 4, emoji: '😢', color: 'text-orange-600', bgColor: 'bg-orange-100 hover:bg-orange-200 border-orange-300' },
    { level: 5, emoji: '😭', color: 'text-red-600', bgColor: 'bg-red-100 hover:bg-red-200 border-red-300' },
];

export function EmojiPainScale({ value, onChange, size = 'md' }: EmojiPainScaleProps) {
    const { language } = useLanguage();
    const { tk } = useChildMode();
    const [hoveredLevel, setHoveredLevel] = useState<number | null>(null);

    const sizeClasses = {
        sm: 'w-12 h-12 text-2xl',
        md: 'w-16 h-16 text-3xl',
        lg: 'w-20 h-20 text-4xl',
    };

    const getLabel = (level: number): string => {
        const labels: Record<string, Record<number, string>> = {
            en: {
                1: 'No hurt',
                2: 'Hurts a little',
                3: 'Hurts some',
                4: 'Hurts a lot',
                5: 'Hurts the most',
            },
            fil: {
                1: 'Walang sakit',
                2: 'Konting sakit',
                3: 'Medyo masakit',
                4: 'Sobrang sakit',
                5: 'Pinakamasakit',
            },
            bcl: {
                1: 'Mayong kulog',
                2: 'Dikit na kulog',
                3: 'Medyo makulog',
                4: 'Grabe na kulog',
                5: 'Pinakamakulog',
            },
        };
        return labels[language]?.[level] || labels.en[level];
    };

    const displayLevel = hoveredLevel ?? value;

    return (
        <div className="flex flex-col items-center gap-4">
            {/* Title */}
            <h3 className="text-lg font-bold text-kids-text">
                {language === 'fil'
                    ? 'Gaano kasakit?'
                    : language === 'bcl'
                    ? 'Gurano kakulog?'
                    : 'How much does it hurt?'}
            </h3>

            {/* Emoji faces */}
            <div className="flex gap-3">
                {painLevels.map((pain) => (
                    <button
                        key={pain.level}
                        onClick={() => onChange(pain.level)}
                        onMouseEnter={() => setHoveredLevel(pain.level)}
                        onMouseLeave={() => setHoveredLevel(null)}
                        className={`
                            ${sizeClasses[size]}
                            ${pain.bgColor}
                            rounded-full border-2
                            flex items-center justify-center
                            transition-all duration-200
                            transform hover:scale-110
                            ${value === pain.level ? 'ring-4 ring-kids-primary scale-110 shadow-lg' : ''}
                        `}
                        aria-label={getLabel(pain.level)}
                    >
                        <span className={pain.color}>{pain.emoji}</span>
                    </button>
                ))}
            </div>

            {/* Label for selected/hovered level */}
            <div className="h-8 flex items-center">
                {displayLevel && (
                    <span className="text-lg font-medium text-kids-text animate-fade-in">
                        {getLabel(displayLevel)}
                    </span>
                )}
            </div>

            {/* Visual scale bar */}
            <div className="w-full max-w-xs h-3 rounded-full bg-gradient-to-r from-green-400 via-yellow-400 to-red-500 relative">
                {value && (
                    <div
                        className="absolute top-1/2 -translate-y-1/2 w-5 h-5 bg-white rounded-full border-2 border-kids-text shadow-lg transition-all duration-300"
                        style={{ left: `${((value - 1) / 4) * 100}%`, transform: 'translate(-50%, -50%)' }}
                    />
                )}
            </div>
        </div>
    );
}

export default EmojiPainScale;
