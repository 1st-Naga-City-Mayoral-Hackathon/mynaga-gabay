'use client';

import { useEffect, useRef } from 'react';
import { GabbyMascot, TalaMascot, BantayMascot } from './mascots';
import type { MascotType, AgeGroup } from '@mynaga/shared';

interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    imagePreviewUrl?: string;
    imageName?: string;
}

interface KidsChatMessagesProps {
    messages: Message[];
    isLoading: boolean;
    mascot: MascotType;
    ageGroup: AgeGroup;
}

const mascotComponents: Record<MascotType, React.ComponentType<{ state: 'idle' | 'happy'; size: 'sm' | 'md' }>> = {
    gabby: GabbyMascot,
    tala: TalaMascot,
    bantay: BantayMascot,
};

export function KidsChatMessages({
    messages,
    isLoading,
    mascot,
    ageGroup,
}: KidsChatMessagesProps) {
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const MascotComponent = mascotComponents[mascot];

    // Auto-scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    // Get font size based on age
    const getFontSize = () => {
        switch (ageGroup) {
            case 'toddler':
                return 'text-2xl leading-relaxed';
            case 'young_child':
                return 'text-xl leading-relaxed';
            default:
                return 'text-lg leading-normal';
        }
    };

    // Get bubble size based on age
    const getBubbleSize = () => {
        switch (ageGroup) {
            case 'toddler':
                return 'p-6 rounded-3xl';
            case 'young_child':
                return 'p-5 rounded-2xl';
            default:
                return 'p-4 rounded-xl';
        }
    };

    return (
        <div className="h-full overflow-y-auto px-4 py-6 space-y-6">
            {messages.map((message) => (
                <div
                    key={message.id}
                    className={`flex items-end gap-3 ${
                        message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                    }`}
                >
                    {/* Avatar */}
                    {message.role === 'assistant' ? (
                        <div className="flex-shrink-0">
                            <MascotComponent state="idle" size="sm" />
                        </div>
                    ) : (
                        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-kids-secondary flex items-center justify-center">
                            <span className="text-2xl">😊</span>
                        </div>
                    )}

                    {/* Message Bubble */}
                    <div
                        className={`
                            max-w-[75%] ${getBubbleSize()}
                            ${
                                message.role === 'assistant'
                                    ? 'bg-white border-2 border-kids-primary/20 shadow-lg'
                                    : 'bg-kids-secondary text-kids-text'
                            }
                        `}
                    >
                        {/* Image attachment */}
                        {message.imagePreviewUrl && (
                            <div className="mb-3">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={message.imagePreviewUrl}
                                    alt={message.imageName || 'Attached image'}
                                    className="max-w-full h-auto rounded-xl border-2 border-kids-primary/20"
                                    style={{ maxHeight: '200px' }}
                                />
                            </div>
                        )}
                        <p className={`${getFontSize()} text-kids-text`}>
                            {message.content}
                        </p>
                    </div>
                </div>
            ))}

            {/* Loading indicator */}
            {isLoading && (
                <div className="flex items-end gap-3">
                    <div className="flex-shrink-0">
                        <MascotComponent state="idle" size="sm" />
                    </div>
                    <div className={`bg-white border-2 border-kids-primary/20 shadow-lg ${getBubbleSize()}`}>
                        <div className="flex gap-2">
                            <div className="w-3 h-3 bg-kids-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                            <div className="w-3 h-3 bg-kids-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                            <div className="w-3 h-3 bg-kids-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                        </div>
                    </div>
                </div>
            )}

            <div ref={messagesEndRef} />
        </div>
    );
}

export default KidsChatMessages;
