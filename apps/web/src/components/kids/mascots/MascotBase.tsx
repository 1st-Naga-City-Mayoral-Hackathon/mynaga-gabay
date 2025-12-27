'use client';

import { ReactNode } from 'react';
import { MascotState } from '@mynaga/shared';

export interface MascotBaseProps {
    state: MascotState;
    size?: 'sm' | 'md' | 'lg' | 'xl';
    className?: string;
    children: ReactNode;
}

const sizeClasses = {
    sm: 'w-16 h-16',
    md: 'w-24 h-24',
    lg: 'w-32 h-32',
    xl: 'w-48 h-48',
};

const stateAnimations: Record<MascotState, string> = {
    idle: 'animate-breathe',
    happy: 'animate-bounce-gentle',
    concerned: 'animate-wiggle',
    thinking: 'animate-pulse-slow',
    waving: 'animate-wave',
    listening: 'animate-breathe',
    speaking: 'animate-speak',
};

export function MascotBase({
    state,
    size = 'lg',
    className = '',
    children,
}: MascotBaseProps) {
    const sizeClass = sizeClasses[size];
    const animationClass = stateAnimations[state];

    return (
        <div
            className={`
                ${sizeClass}
                ${animationClass}
                transition-all duration-300
                flex items-center justify-center
                ${className}
            `}
            role="img"
            aria-label="Mascot character"
        >
            {children}
        </div>
    );
}

export default MascotBase;
