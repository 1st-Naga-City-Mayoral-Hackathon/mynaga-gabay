'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useChildMode } from '@/contexts/ChildModeContext';
import type { AgeGroup } from '@mynaga/shared';

interface KidsChatInputProps {
    onSubmit: (text: string) => void;
    onQuickResponse: (response: string) => void;
    isLoading: boolean;
    ageGroup: AgeGroup;
    lastAssistantMessage?: string;
    onImageAttach?: (file: File, previewUrl: string) => void;
    onSpeakingChange?: (isSpeaking: boolean) => void;
}

interface QuickButton {
    label: string;
    value: string;
    emoji: string;
    color: string;
}

// Voice mode states
type VoiceModeState = 'off' | 'listening' | 'processing' | 'speaking';

// Web Speech API language codes
const WEB_SPEECH_LANGS: Record<string, string> = {
    en: 'en-US',
    fil: 'fil-PH',
};

// TTS language codes
const TTS_LANGS: Record<string, string> = {
    en: 'eng',
    fil: 'fil',
    bcl: 'bcl',
};

export function KidsChatInput({
    onSubmit,
    onQuickResponse,
    isLoading,
    ageGroup,
    lastAssistantMessage,
    onImageAttach,
    onSpeakingChange,
}: KidsChatInputProps) {
    const { language } = useLanguage();
    const { tk } = useChildMode();
    const [input, setInput] = useState('');
    const [showKeyboard, setShowKeyboard] = useState(ageGroup !== 'toddler');

    // Voice mode state
    const [voiceMode, setVoiceMode] = useState<VoiceModeState>('off');
    const [interimTranscript, setInterimTranscript] = useState('');

    // Image attachment state
    const [attachedImage, setAttachedImage] = useState<{
        file: File;
        previewUrl: string;
    } | null>(null);

    // Refs
    const fileInputRef = useRef<HTMLInputElement>(null);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const recognitionRef = useRef<any>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const isVoiceModeActiveRef = useRef(false);
    const lastProcessedMessageRef = useRef<string | null>(null);
    const onSubmitRef = useRef(onSubmit);

    // Keep onSubmit ref up to date
    useEffect(() => {
        onSubmitRef.current = onSubmit;
    }, [onSubmit]);

    // Sync ref with state
    useEffect(() => {
        isVoiceModeActiveRef.current = voiceMode !== 'off';
    }, [voiceMode]);

    // Notify parent when speaking state changes
    useEffect(() => {
        onSpeakingChange?.(voiceMode === 'speaking');
    }, [voiceMode, onSpeakingChange]);

    // Quick response buttons based on language
    const getQuickButtons = (): QuickButton[] => {
        if (language === 'fil') {
            return [
                { label: 'Oo', value: 'Oo', emoji: '👍', color: 'bg-kids-success' },
                { label: 'Hindi', value: 'Hindi', emoji: '👎', color: 'bg-kids-danger' },
                { label: 'Masakit', value: 'Masakit', emoji: '🤕', color: 'bg-kids-warning' },
                { label: 'Okay lang', value: 'Okay lang ako', emoji: '😊', color: 'bg-kids-secondary' },
            ];
        } else if (language === 'bcl') {
            return [
                { label: 'Iyo', value: 'Iyo', emoji: '👍', color: 'bg-kids-success' },
                { label: 'Dai', value: 'Dai', emoji: '👎', color: 'bg-kids-danger' },
                { label: 'Masakit', value: 'Masakit', emoji: '🤕', color: 'bg-kids-warning' },
                { label: 'Okey lang', value: 'Okey lang ako', emoji: '😊', color: 'bg-kids-secondary' },
            ];
        }
        return [
            { label: 'Yes', value: 'Yes', emoji: '👍', color: 'bg-kids-success' },
            { label: 'No', value: 'No', emoji: '👎', color: 'bg-kids-danger' },
            { label: 'It hurts', value: 'It hurts', emoji: '🤕', color: 'bg-kids-warning' },
            { label: "I'm okay", value: "I'm okay", emoji: '😊', color: 'bg-kids-secondary' },
        ];
    };

    // Symptom quick buttons
    const getSymptomButtons = (): QuickButton[] => {
        if (language === 'fil') {
            return [
                { label: 'Ulo', value: 'Masakit ang ulo ko', emoji: '🤯', color: 'bg-kids-accent' },
                { label: 'Tiyan', value: 'Masakit ang tiyan ko', emoji: '🤢', color: 'bg-kids-accent' },
                { label: 'Mainit', value: 'Mainit ang pakiramdam ko', emoji: '🥵', color: 'bg-kids-warning' },
                { label: 'Ubo', value: 'Lagi akong umuubo', emoji: '😷', color: 'bg-kids-secondary' },
            ];
        } else if (language === 'bcl') {
            return [
                { label: 'Payo', value: 'Masakit an payo ko', emoji: '🤯', color: 'bg-kids-accent' },
                { label: 'Tulak', value: 'Masakit an tulak ko', emoji: '🤢', color: 'bg-kids-accent' },
                { label: 'Mainit', value: 'Mainit an hawak ko', emoji: '🥵', color: 'bg-kids-warning' },
                { label: 'Ubo', value: 'Pirmi akong nag-ubo', emoji: '😷', color: 'bg-kids-secondary' },
            ];
        }
        return [
            { label: 'Head', value: 'My head hurts', emoji: '🤯', color: 'bg-kids-accent' },
            { label: 'Tummy', value: 'My tummy hurts', emoji: '🤢', color: 'bg-kids-accent' },
            { label: 'Hot', value: 'I feel really hot', emoji: '🥵', color: 'bg-kids-warning' },
            { label: 'Cough', value: 'I keep coughing', emoji: '😷', color: 'bg-kids-secondary' },
        ];
    };

    const quickButtons = getQuickButtons();
    const symptomButtons = getSymptomButtons();

    // TTS playback
    const playTTS = useCallback(
        async (text: string): Promise<void> => {
            if (!text || !isVoiceModeActiveRef.current) return;

            setVoiceMode('speaking');
            const ttsLang = TTS_LANGS[language] || 'bcl';

            try {
                const response = await fetch('/api/tts', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ text, language: ttsLang }),
                });

                if (!response.ok) {
                    throw new Error('TTS failed');
                }

                const audioBlob = await response.blob();
                const audioUrl = URL.createObjectURL(audioBlob);

                return new Promise((resolve) => {
                    const audio = new Audio(audioUrl);
                    audioRef.current = audio;

                    audio.onended = () => {
                        URL.revokeObjectURL(audioUrl);
                        resolve();
                    };

                    audio.onerror = () => {
                        URL.revokeObjectURL(audioUrl);
                        resolve();
                    };

                    audio.play().catch(() => resolve());
                });
            } catch {
                // Fall back to browser Speech Synthesis
                if (language === 'en' || language === 'fil') {
                    try {
                        if (!('speechSynthesis' in window)) return;
                        window.speechSynthesis.cancel();

                        await new Promise<void>((resolve) => {
                            const utterance = new SpeechSynthesisUtterance(text);
                            utterance.lang = language === 'fil' ? 'fil-PH' : 'en-US';
                            utterance.onend = () => resolve();
                            utterance.onerror = () => resolve();
                            window.speechSynthesis.speak(utterance);
                        });
                    } catch {
                        // Ignore fallback errors
                    }
                }
            }
        },
        [language]
    );

    // Start listening with Web Speech API
    const startListening = useCallback(() => {
        if (!isVoiceModeActiveRef.current) return;

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            setVoiceMode('off');
            return;
        }

        setVoiceMode('listening');
        setInterimTranscript('');

        if (recognitionRef.current) {
            try {
                recognitionRef.current.abort();
            } catch {
                // ignore
            }
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = WEB_SPEECH_LANGS[language] || 'en-US';

        let finalTranscript = '';

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        recognition.onresult = (event: any) => {
            let interimText = '';
            let finalText = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalText += transcript;
                } else {
                    interimText += transcript;
                }
            }

            if (finalText) {
                finalTranscript = finalText;
            }
            setInterimTranscript(interimText);
        };

        recognition.onend = () => {
            setInterimTranscript('');

            if (finalTranscript && isVoiceModeActiveRef.current) {
                setVoiceMode('processing');
                setInput(finalTranscript);
                setTimeout(() => {
                    onSubmitRef.current(finalTranscript);
                }, 100);
            } else if (isVoiceModeActiveRef.current) {
                // Restart listening if no speech detected
                setTimeout(() => {
                    if (isVoiceModeActiveRef.current) startListening();
                }, 500);
            }
        };

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        recognition.onerror = (event: any) => {
            if (event.error === 'not-allowed') {
                setVoiceMode('off');
                isVoiceModeActiveRef.current = false;
            } else if (event.error !== 'aborted' && isVoiceModeActiveRef.current) {
                setTimeout(() => {
                    if (isVoiceModeActiveRef.current) startListening();
                }, 1000);
            }
        };

        recognitionRef.current = recognition;

        try {
            recognition.start();
        } catch {
            if (isVoiceModeActiveRef.current) {
                setTimeout(() => startListening(), 500);
            }
        }
    }, [language]);

    // Handle Bikol STT (Python backend)
    const startBikolListening = useCallback(async () => {
        if (!isVoiceModeActiveRef.current) return;

        setVoiceMode('listening');

        try {
            if (mediaRecorderRef.current?.state === 'recording') return;

            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

            const mediaRecorder = new MediaRecorder(stream, {
                mimeType: MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4',
            });

            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = async () => {
                stream.getTracks().forEach((track) => track.stop());

                if (!isVoiceModeActiveRef.current) return;

                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                setVoiceMode('processing');

                try {
                    const formData = new FormData();
                    formData.append('audio', audioBlob, 'recording.webm');
                    formData.append('language', 'bcl');

                    const response = await fetch('/api/stt', {
                        method: 'POST',
                        body: formData,
                    });

                    if (response.ok) {
                        const result = await response.json();
                        if (result.text && isVoiceModeActiveRef.current) {
                            setInput(result.text);
                            onSubmitRef.current(result.text);
                        } else if (isVoiceModeActiveRef.current) {
                            setTimeout(() => {
                                if (isVoiceModeActiveRef.current) startBikolListening();
                            }, 1000);
                        }
                    } else if (isVoiceModeActiveRef.current) {
                        setTimeout(() => {
                            if (isVoiceModeActiveRef.current) startBikolListening();
                        }, 1000);
                    }
                } catch {
                    if (isVoiceModeActiveRef.current) {
                        setTimeout(() => {
                            if (isVoiceModeActiveRef.current) startBikolListening();
                        }, 1000);
                    }
                }
            };

            mediaRecorder.start();

            // Auto-stop after 10 seconds
            setTimeout(() => {
                if (mediaRecorder.state === 'recording') {
                    mediaRecorder.stop();
                }
            }, 10000);
        } catch {
            setVoiceMode('off');
        }
    }, []);

    // Watch for new assistant messages to play TTS
    useEffect(() => {
        if (
            voiceMode === 'processing' &&
            lastAssistantMessage &&
            lastAssistantMessage !== lastProcessedMessageRef.current &&
            !isLoading
        ) {
            lastProcessedMessageRef.current = lastAssistantMessage;

            playTTS(lastAssistantMessage).then(() => {
                if (isVoiceModeActiveRef.current) {
                    if (language === 'bcl') {
                        startBikolListening();
                    } else {
                        startListening();
                    }
                }
            });
        }
    }, [lastAssistantMessage, isLoading, voiceMode, playTTS, startListening, startBikolListening, language]);

    // Toggle voice mode
    const handleVoiceModeToggle = useCallback(async () => {
        if (voiceMode !== 'off') {
            // Stop voice mode
            isVoiceModeActiveRef.current = false;

            if (recognitionRef.current) {
                recognitionRef.current.abort();
            }
            if (audioRef.current) {
                audioRef.current.pause();
            }
            if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
                mediaRecorderRef.current.stop();
            }

            setVoiceMode('off');
            setInterimTranscript('');
            lastProcessedMessageRef.current = null;
        } else {
            // Start voice mode
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                stream.getTracks().forEach((track) => track.stop());

                isVoiceModeActiveRef.current = true;
                lastProcessedMessageRef.current = null;

                if (language === 'bcl') {
                    startBikolListening();
                } else {
                    startListening();
                }
            } catch {
                // Mic permission denied - show child-friendly message
                alert(
                    language === 'fil'
                        ? 'Kailangan ng permission sa microphone para magsalita!'
                        : language === 'bcl'
                          ? 'Kaipuhan nin permission sa microphone para magtaram!'
                          : 'I need microphone permission to hear you talk!'
                );
            }
        }
    }, [voiceMode, language, startListening, startBikolListening]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            isVoiceModeActiveRef.current = false;
            if (recognitionRef.current) {
                recognitionRef.current.abort();
            }
            if (audioRef.current) {
                audioRef.current.pause();
            }
            if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
                mediaRecorderRef.current.stop();
            }
            if (attachedImage?.previewUrl) {
                URL.revokeObjectURL(attachedImage.previewUrl);
            }
        };
    }, [attachedImage?.previewUrl]);

    const handleSubmit = useCallback(() => {
        if ((input.trim() || attachedImage) && !isLoading) {
            onSubmit(input.trim() || '[Image attached]');
            setInput('');
            if (attachedImage) {
                setAttachedImage(null);
            }
        }
    }, [input, isLoading, onSubmit, attachedImage]);

    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
            }
        },
        [handleSubmit]
    );

    const handleImageSelect = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0];
            if (!file) return;

            const previewUrl = URL.createObjectURL(file);
            setAttachedImage({ file, previewUrl });
            onImageAttach?.(file, previewUrl);
            e.currentTarget.value = '';
        },
        [onImageAttach]
    );

    const handleClearImage = useCallback(() => {
        if (attachedImage?.previewUrl) {
            URL.revokeObjectURL(attachedImage.previewUrl);
        }
        setAttachedImage(null);
    }, [attachedImage?.previewUrl]);

    // Button size based on age
    const getButtonSize = () => {
        switch (ageGroup) {
            case 'toddler':
                return 'min-w-[100px] h-20 text-xl';
            case 'young_child':
                return 'min-w-[80px] h-16 text-lg';
            default:
                return 'min-w-[70px] h-14 text-base';
        }
    };

    const isVoiceModeActive = voiceMode !== 'off';

    // Get voice button style based on state
    const getVoiceButtonStyle = () => {
        switch (voiceMode) {
            case 'listening':
                return 'bg-kids-primary animate-pulse shadow-lg shadow-kids-primary/50';
            case 'processing':
                return 'bg-kids-accent';
            case 'speaking':
                return 'bg-kids-success animate-bounce-gentle';
            default:
                return 'bg-kids-secondary hover:bg-kids-secondary/80';
        }
    };

    const getVoiceLabel = () => {
        switch (voiceMode) {
            case 'listening':
                return language === 'fil' ? 'Nakinig...' : language === 'bcl' ? 'Nagdadangog...' : 'Listening...';
            case 'processing':
                return language === 'fil' ? 'Nag-iisip...' : language === 'bcl' ? 'Nag-iisip...' : 'Thinking...';
            case 'speaking':
                return language === 'fil' ? 'Nagsasalita...' : language === 'bcl' ? 'Nagtataram...' : 'Speaking...';
            default:
                return language === 'fil' ? 'Magsalita' : language === 'bcl' ? 'Magtaram' : 'Talk to me';
        }
    };

    return (
        <div className="bg-kids-surface border-t-2 border-kids-primary/20 px-4 py-4 space-y-4">
            {/* Voice Mode Status */}
            {isVoiceModeActive && (
                <div className="flex items-center justify-center gap-3 py-3 px-4 rounded-2xl bg-kids-primary/10 border-2 border-kids-primary/30">
                    <div
                        className={`w-4 h-4 rounded-full ${
                            voiceMode === 'listening'
                                ? 'bg-kids-primary animate-ping'
                                : voiceMode === 'speaking'
                                  ? 'bg-kids-success animate-pulse'
                                  : 'bg-kids-accent animate-spin'
                        }`}
                    />
                    <span className="text-lg font-medium text-kids-text">
                        {getVoiceLabel()}
                    </span>
                    {interimTranscript && (
                        <span className="text-kids-textLight italic truncate max-w-[150px]">
                            &quot;{interimTranscript}&quot;
                        </span>
                    )}
                </div>
            )}

            {/* Image Preview */}
            {attachedImage && (
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-white border-2 border-kids-primary/30">
                    <div className="relative">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={attachedImage.previewUrl}
                            alt="Attached"
                            className="h-20 w-20 rounded-xl object-cover border-2 border-kids-primary/20"
                        />
                        <button
                            type="button"
                            onClick={handleClearImage}
                            className="absolute -top-2 -right-2 bg-kids-danger text-white rounded-full h-7 w-7 flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
                        >
                            ✕
                        </button>
                    </div>
                    <div className="flex-1">
                        <p className="text-kids-text font-medium">
                            {language === 'fil'
                                ? 'Larawan ko!'
                                : language === 'bcl'
                                  ? 'Ladawan ko!'
                                  : 'My picture!'}
                        </p>
                        <p className="text-kids-textLight text-sm truncate">
                            {attachedImage.file.name}
                        </p>
                    </div>
                </div>
            )}

            {/* Quick Response Buttons */}
            <div className="space-y-3">
                {/* Yes/No/Basic responses */}
                <div className="flex flex-wrap justify-center gap-3">
                    {quickButtons.map((button) => (
                        <button
                            key={button.value}
                            onClick={() => onQuickResponse(button.value)}
                            disabled={isLoading || isVoiceModeActive}
                            className={`
                                ${button.color} ${getButtonSize()}
                                px-4 rounded-2xl
                                flex flex-col items-center justify-center
                                font-bold text-white
                                shadow-lg hover:shadow-xl
                                transform hover:scale-105 active:scale-95
                                transition-all duration-200
                                disabled:opacity-50 disabled:cursor-not-allowed
                            `}
                        >
                            <span className="text-2xl mb-1">{button.emoji}</span>
                            <span>{button.label}</span>
                        </button>
                    ))}
                </div>

                {/* Symptom buttons (for young_child and preteen) */}
                {ageGroup !== 'toddler' && (
                    <div className="flex flex-wrap justify-center gap-2">
                        {symptomButtons.map((button) => (
                            <button
                                key={button.value}
                                onClick={() => onQuickResponse(button.value)}
                                disabled={isLoading || isVoiceModeActive}
                                className={`
                                    ${button.color}/80 hover:${button.color}
                                    px-4 py-2 rounded-xl
                                    flex items-center gap-2
                                    font-medium text-white text-sm
                                    shadow hover:shadow-md
                                    transform hover:scale-105 active:scale-95
                                    transition-all duration-200
                                    disabled:opacity-50 disabled:cursor-not-allowed
                                `}
                            >
                                <span>{button.emoji}</span>
                                <span>{button.label}</span>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Voice & Image Buttons */}
            <div className="flex justify-center gap-4">
                {/* Voice Button */}
                <button
                    onClick={handleVoiceModeToggle}
                    disabled={isLoading && !isVoiceModeActive}
                    className={`
                        ${getVoiceButtonStyle()}
                        px-6 py-4 rounded-2xl
                        flex items-center gap-3
                        font-bold text-white
                        shadow-lg hover:shadow-xl
                        transform hover:scale-105 active:scale-95
                        transition-all duration-200
                        disabled:opacity-50 disabled:cursor-not-allowed
                        ${ageGroup === 'toddler' ? 'text-xl' : 'text-lg'}
                    `}
                >
                    <span className="text-2xl">
                        {voiceMode === 'listening' ? '👂' : voiceMode === 'speaking' ? '🔊' : '🎤'}
                    </span>
                    <span>{getVoiceLabel()}</span>
                </button>

                {/* Camera/Image Button */}
                <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isLoading || isVoiceModeActive}
                    className={`
                        bg-kids-accent hover:bg-kids-accent/80
                        px-6 py-4 rounded-2xl
                        flex items-center gap-3
                        font-bold text-white
                        shadow-lg hover:shadow-xl
                        transform hover:scale-105 active:scale-95
                        transition-all duration-200
                        disabled:opacity-50 disabled:cursor-not-allowed
                        ${ageGroup === 'toddler' ? 'text-xl' : 'text-lg'}
                    `}
                >
                    <span className="text-2xl">📷</span>
                    <span>
                        {language === 'fil'
                            ? 'Kuha ng litrato'
                            : language === 'bcl'
                              ? 'Kuha nin ladawan'
                              : 'Take a picture'}
                    </span>
                </button>

                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={handleImageSelect}
                />
            </div>

            {/* Text Input (hidden for toddlers by default, toggleable) */}
            {ageGroup === 'toddler' ? (
                <button
                    onClick={() => setShowKeyboard(!showKeyboard)}
                    className="w-full py-2 text-kids-textLight text-sm hover:text-kids-text transition-colors"
                >
                    {showKeyboard
                        ? language === 'fil'
                            ? '▲ Itago ang keyboard'
                            : language === 'bcl'
                              ? '▲ Itago an keyboard'
                              : '▲ Hide keyboard'
                        : language === 'fil'
                          ? '▼ Ipakita ang keyboard'
                          : language === 'bcl'
                            ? '▼ Ipahiling an keyboard'
                            : '▼ Show keyboard'}
                </button>
            ) : null}

            {(ageGroup !== 'toddler' || showKeyboard) && (
                <div className="flex gap-3">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={
                            isVoiceModeActive
                                ? getVoiceLabel()
                                : language === 'fil'
                                  ? 'Mag-type dito...'
                                  : language === 'bcl'
                                    ? 'Mag-type digdi...'
                                    : 'Type here...'
                        }
                        disabled={isLoading || isVoiceModeActive}
                        className={`
                            flex-1 px-5 py-4 rounded-2xl
                            bg-white border-2 border-kids-primary/30
                            focus:border-kids-primary focus:outline-none
                            text-kids-text placeholder:text-kids-textLight
                            ${ageGroup === 'young_child' ? 'text-lg' : 'text-base'}
                            disabled:opacity-50 disabled:bg-gray-100
                        `}
                    />
                    <button
                        onClick={handleSubmit}
                        disabled={(!input.trim() && !attachedImage) || isLoading || isVoiceModeActive}
                        className={`
                            px-6 py-4 rounded-2xl
                            bg-kids-primary hover:bg-kids-primary-dark
                            text-white font-bold
                            shadow-lg hover:shadow-xl
                            transform hover:scale-105 active:scale-95
                            transition-all duration-200
                            disabled:opacity-50 disabled:cursor-not-allowed
                            disabled:transform-none
                        `}
                    >
                        {isLoading ? (
                            <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                                />
                            </svg>
                        )}
                    </button>
                </div>
            )}
        </div>
    );
}

export default KidsChatInput;
