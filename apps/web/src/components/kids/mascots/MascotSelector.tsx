'use client';

import { useState } from 'react';
import { MascotType, MASCOT_CONFIGS } from '@mynaga/shared';
import { useLanguage } from '@/contexts/LanguageContext';
import { GabbyMascot } from './GabbyMascot';
import { TalaMascot } from './TalaMascot';
import { BantayMascot } from './BantayMascot';

interface MascotSelectorProps {
    selectedMascot?: MascotType;
    onSelect: (mascot: MascotType) => void;
    className?: string;
}

const mascotComponents: Record<MascotType, React.ComponentType<{ state?: 'idle' | 'happy'; size?: 'sm' | 'md' | 'lg' | 'xl' }>> = {
    gabby: GabbyMascot,
    tala: TalaMascot,
    bantay: BantayMascot,
};

export function MascotSelector({ selectedMascot, onSelect, className = '' }: MascotSelectorProps) {
    const { language } = useLanguage();
    const [hoveredMascot, setHoveredMascot] = useState<MascotType | null>(null);

    const mascots: MascotType[] = ['gabby', 'tala', 'bantay'];

    return (
        <div className={`${className}`}>
            <h3 className="text-center text-xl font-bold text-kids-text mb-6">
                {language === 'fil' ? 'Piliin ang kaibigan mo!' :
                 language === 'bcl' ? 'Magpili nin amigo mo!' :
                 'Choose your friend!'}
            </h3>

            <div className="flex flex-wrap justify-center gap-6">
                {mascots.map((mascotType) => {
                    const config = MASCOT_CONFIGS[mascotType];
                    const MascotComponent = mascotComponents[mascotType];
                    const isSelected = selectedMascot === mascotType;
                    const isHovered = hoveredMascot === mascotType;

                    return (
                        <button
                            key={mascotType}
                            onClick={() => onSelect(mascotType)}
                            onMouseEnter={() => setHoveredMascot(mascotType)}
                            onMouseLeave={() => setHoveredMascot(null)}
                            className={`
                                relative p-4 rounded-3xl transition-all duration-300
                                ${isSelected
                                    ? 'bg-kids-primary/20 ring-4 ring-kids-primary scale-105'
                                    : 'bg-kids-surface hover:bg-kids-primary/10'
                                }
                                focus:outline-none focus:ring-4 focus:ring-kids-secondary
                            `}
                            aria-label={`Select ${config.name[language as 'en' | 'fil' | 'bcl'] || config.name.en}`}
                        >
                            {/* Mascot */}
                            <div className="flex flex-col items-center">
                                <MascotComponent
                                    state={isHovered || isSelected ? 'happy' : 'idle'}
                                    size="lg"
                                />

                                {/* Name */}
                                <span className="mt-2 text-lg font-bold text-kids-text">
                                    {config.name[language as 'en' | 'fil' | 'bcl'] || config.name.en}
                                </span>

                                {/* Description */}
                                <span className="text-sm text-kids-textLight text-center max-w-[120px]">
                                    {config.description[language as 'en' | 'fil' | 'bcl'] || config.description.en}
                                </span>
                            </div>

                            {/* Selected checkmark */}
                            {isSelected && (
                                <div className="absolute top-2 right-2 w-8 h-8 bg-kids-success rounded-full flex items-center justify-center">
                                    <svg
                                        className="w-5 h-5 text-white"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={3}
                                            d="M5 13l4 4L19 7"
                                        />
                                    </svg>
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

export default MascotSelector;
