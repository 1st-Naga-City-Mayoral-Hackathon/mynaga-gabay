'use client';

import { useState, useCallback, useEffect } from 'react';
import { useChildMode } from '@/contexts/ChildModeContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { GabbyMascot, TalaMascot, BantayMascot } from './mascots';
import { KidsChatMessages } from './KidsChatMessages';
import { KidsChatInput } from './KidsChatInput';
import { EscalationBanner } from './EscalationBanner';
import type { MascotType, MascotState, EscalationLevel } from '@mynaga/shared';

interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    imagePreviewUrl?: string;
    imageName?: string;
}

interface KidsChatProps {
    onExitKidsMode?: () => void;
}

const mascotComponents: Record<MascotType, React.ComponentType<{ state: MascotState; size: 'sm' | 'md' | 'lg' | 'xl' }>> = {
    gabby: GabbyMascot,
    tala: TalaMascot,
    bantay: BantayMascot,
};

export function KidsChat({ onExitKidsMode }: KidsChatProps) {
    const { language } = useLanguage();
    const {
        mascot,
        mascotState,
        setMascotState,
        ageGroup,
        settings,
        tk,
        getMascotGreeting,
    } = useChildMode();

    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [escalationLevel, setEscalationLevel] = useState<EscalationLevel | null>(null);
    const [showEscalationBanner, setShowEscalationBanner] = useState(false);
    const [attachedImage, setAttachedImage] = useState<{
        file: File;
        previewUrl: string;
    } | null>(null);

    // Get last assistant message for TTS
    const lastAssistantMessage = messages
        .filter((m) => m.role === 'assistant')
        .slice(-1)[0]?.content;

    const MascotComponent = mascotComponents[mascot];

    // Send initial greeting
    useEffect(() => {
        const greeting = getMascotGreeting();
        const howFeeling = tk('kids.howFeeling');

        setMessages([
            {
                id: 'greeting',
                role: 'assistant',
                content: `${greeting} ${howFeeling}`,
            },
        ]);

        // Wave animation on load
        setMascotState('waving');
        setTimeout(() => setMascotState('idle'), 2000);
    }, [getMascotGreeting, tk, setMascotState]);

    const handleSubmit = useCallback(
        async (text: string) => {
            if ((!text.trim() && !attachedImage) || isLoading) return;

            const userMessage: Message = {
                id: crypto.randomUUID(),
                role: 'user',
                content: text.trim() || '[Image attached]',
                imagePreviewUrl: attachedImage?.previewUrl,
                imageName: attachedImage?.file?.name,
            };

            setMessages((prev) => [...prev, userMessage]);
            setIsLoading(true);
            setError(null);
            setMascotState('thinking');

            // Clear attached image after adding to message
            if (attachedImage) {
                setAttachedImage(null);
            }

            try {
                const response = await fetch('/api/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        messages: [...messages, userMessage].map((m) => ({
                            role: m.role,
                            content: m.content,
                        })),
                        language,
                        childMode: {
                            enabled: true,
                            ageGroup,
                            profileId: settings.activeProfile?.id,
                            supervisionMode: settings.supervision.mode,
                            mascot,
                        },
                        hasImageAttachment: Boolean(attachedImage),
                    }),
                });

                if (!response.ok) {
                    throw new Error('Failed to get response');
                }

                const reader = response.body?.getReader();
                const decoder = new TextDecoder();

                const assistantMessage: Message = {
                    id: crypto.randomUUID(),
                    role: 'assistant',
                    content: '',
                };

                setMessages((prev) => [...prev, assistantMessage]);

                if (reader) {
                    let done = false;
                    while (!done) {
                        const result = await reader.read();
                        done = result.done;
                        if (done) break;

                        const chunk = decoder.decode(result.value, { stream: true });
                        const lines = chunk.split('\n');

                        for (const line of lines) {
                            if (line.startsWith('0:')) {
                                try {
                                    const payload = JSON.parse(line.slice(2));

                                    if (typeof payload === 'string') {
                                        assistantMessage.content += payload;
                                    } else if (
                                        typeof payload === 'object' &&
                                        payload !== null
                                    ) {
                                        // Handle structured response
                                        if (typeof payload.text === 'string') {
                                            assistantMessage.content = payload.text;
                                        }
                                        // Check for escalation
                                        if (payload.escalation) {
                                            setEscalationLevel(payload.escalation.level);
                                            if (payload.escalation.level !== 'low') {
                                                setShowEscalationBanner(true);
                                            }
                                        }
                                    }

                                    setMessages((prev) =>
                                        prev.map((m) =>
                                            m.id === assistantMessage.id
                                                ? { ...m, content: assistantMessage.content }
                                                : m
                                        )
                                    );
                                } catch {
                                    // Skip malformed lines
                                }
                            }
                        }
                    }
                }

                // Happy animation after response
                setMascotState('happy');
                setTimeout(() => setMascotState('idle'), 1500);
            } catch (err) {
                setError(
                    language === 'fil'
                        ? 'May problema. Subukan ulit.'
                        : language === 'bcl'
                        ? 'May problema. Prubar giraray.'
                        : 'Something went wrong. Try again!'
                );
                setMascotState('concerned');
                setTimeout(() => setMascotState('idle'), 2000);
            } finally {
                setIsLoading(false);
            }
        },
        [messages, isLoading, language, ageGroup, settings, mascot, setMascotState, attachedImage]
    );

    const handleImageAttach = useCallback((file: File, previewUrl: string) => {
        setAttachedImage({ file, previewUrl });
    }, []);

    const handleQuickResponse = useCallback(
        (response: string) => {
            handleSubmit(response);
        },
        [handleSubmit]
    );

    const handleDismissEscalation = useCallback(() => {
        setShowEscalationBanner(false);
    }, []);

    const handleSpeakingChange = useCallback((isSpeaking: boolean) => {
        if (isSpeaking) {
            setMascotState('speaking');
        } else {
            setMascotState('idle');
        }
    }, [setMascotState]);

    // Get age-appropriate font size
    const getFontSizeClass = () => {
        switch (ageGroup) {
            case 'toddler':
                return 'text-2xl';
            case 'young_child':
                return 'text-xl';
            default:
                return 'text-lg';
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-4rem)] bg-kids-background">
            {/* Escalation Banner */}
            {showEscalationBanner && escalationLevel && (
                <EscalationBanner
                    level={escalationLevel}
                    onDismiss={handleDismissEscalation}
                    childName={settings.activeProfile?.preferredName}
                />
            )}

            {/* Header with Mascot */}
            <div className="flex items-center justify-between px-4 py-3 bg-kids-surface border-b-2 border-kids-primary/20">
                <div className="flex items-center gap-3">
                    <MascotComponent state={mascotState} size="md" />
                    <div>
                        <h1 className={`font-bold text-kids-text ${getFontSizeClass()}`}>
                            {mascot === 'gabby' ? 'Gabby' : mascot === 'tala' ? 'Tala' : 'Bantay'}
                        </h1>
                        <p className="text-sm text-kids-textLight">
                            {tk('kids.howFeeling')}
                        </p>
                    </div>
                </div>

                {/* Exit Kids Mode button (for guardian) */}
                {onExitKidsMode && (
                    <button
                        onClick={onExitKidsMode}
                        className="text-xs text-kids-textLight hover:text-kids-text px-3 py-1 rounded-full border border-kids-textLight/30 hover:border-kids-text/50 transition-colors"
                    >
                        {language === 'fil' ? 'Lumabas' : language === 'bcl' ? 'Lumuwas' : 'Exit'}
                    </button>
                )}
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-hidden">
                <KidsChatMessages
                    messages={messages}
                    isLoading={isLoading}
                    mascot={mascot}
                    ageGroup={ageGroup || 'young_child'}
                />
            </div>

            {/* Error Display */}
            {error && (
                <div className="px-4 py-3 bg-kids-danger/10 text-kids-danger text-center rounded-lg mx-4 mb-2">
                    {error}
                </div>
            )}

            {/* Input Area */}
            <KidsChatInput
                onSubmit={handleSubmit}
                onQuickResponse={handleQuickResponse}
                isLoading={isLoading}
                ageGroup={ageGroup || 'young_child'}
                lastAssistantMessage={lastAssistantMessage}
                onImageAttach={handleImageAttach}
                onSpeakingChange={handleSpeakingChange}
            />
        </div>
    );
}

export default KidsChat;
