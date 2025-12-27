'use client';

import { useState, useCallback } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { InteractiveBodyMap } from './InteractiveBodyMap';
import { EmojiPainScale } from './EmojiPainScale';
import type { BodyRegion, CollectedSymptom } from '@mynaga/shared';

interface VisualSymptomPickerProps {
    onSymptomCollected: (symptom: Omit<CollectedSymptom, 'id' | 'timestamp'>) => void;
    onComplete: () => void;
    onCancel?: () => void;
}

type Step = 'body' | 'pain' | 'duration' | 'confirm';

interface DurationOption {
    value: number;
    unit: 'minutes' | 'hours' | 'days';
    label: Record<string, string>;
}

const durationOptions: DurationOption[] = [
    {
        value: 0,
        unit: 'minutes',
        label: { en: 'Just started', fil: 'Ngayon lang', bcl: 'Ngunyan lang' },
    },
    {
        value: 1,
        unit: 'hours',
        label: { en: 'A few hours', fil: 'Ilang oras', bcl: 'Pirang oras' },
    },
    {
        value: 1,
        unit: 'days',
        label: { en: 'Since yesterday', fil: 'Mula kahapon', bcl: 'Puon kasuudma' },
    },
    {
        value: 3,
        unit: 'days',
        label: { en: 'A few days', fil: 'Ilang araw', bcl: 'Pirang aldaw' },
    },
];

export function VisualSymptomPicker({
    onSymptomCollected,
    onComplete,
    onCancel,
}: VisualSymptomPickerProps) {
    const { language } = useLanguage();
    const [step, setStep] = useState<Step>('body');
    const [selectedRegions, setSelectedRegions] = useState<BodyRegion[]>([]);
    const [painLevel, setPainLevel] = useState<number>(0);
    const [duration, setDuration] = useState<DurationOption | null>(null);

    const handleRegionSelect = useCallback((region: BodyRegion) => {
        setSelectedRegions((prev) =>
            prev.includes(region) ? prev.filter((r) => r !== region) : [...prev, region]
        );
    }, []);

    const handleNext = useCallback(() => {
        switch (step) {
            case 'body':
                if (selectedRegions.length > 0) setStep('pain');
                break;
            case 'pain':
                if (painLevel > 0) setStep('duration');
                break;
            case 'duration':
                if (duration) setStep('confirm');
                break;
            case 'confirm':
                // Submit all symptoms
                selectedRegions.forEach((region) => {
                    onSymptomCollected({
                        symptomId: `${region}-pain`,
                        bodyRegion: region,
                        painLevel,
                        duration: duration
                            ? { value: duration.value, unit: duration.unit }
                            : undefined,
                    });
                });
                onComplete();
                break;
        }
    }, [step, selectedRegions, painLevel, duration, onSymptomCollected, onComplete]);

    const handleBack = useCallback(() => {
        switch (step) {
            case 'pain':
                setStep('body');
                break;
            case 'duration':
                setStep('pain');
                break;
            case 'confirm':
                setStep('duration');
                break;
        }
    }, [step]);

    const getStepTitle = (): string => {
        const titles: Record<string, Record<Step, string>> = {
            en: {
                body: 'Where does it hurt?',
                pain: 'How much does it hurt?',
                duration: 'How long has it hurt?',
                confirm: 'Is this right?',
            },
            fil: {
                body: 'Saan masakit?',
                pain: 'Gaano kasakit?',
                duration: 'Gaano katagal na?',
                confirm: 'Tama ba ito?',
            },
            bcl: {
                body: 'Haen an masakit?',
                pain: 'Gurano kakulog?',
                duration: 'Gurano na kahaloy?',
                confirm: 'Tama ba ini?',
            },
        };
        return titles[language]?.[step] || titles.en[step];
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

    const getPainLabel = (level: number): string => {
        const labels: Record<string, Record<number, string>> = {
            en: { 1: 'No hurt', 2: 'Little', 3: 'Some', 4: 'A lot', 5: 'Most' },
            fil: { 1: 'Wala', 2: 'Konti', 3: 'Medyo', 4: 'Sobra', 5: 'Pinaka' },
            bcl: { 1: 'Mayo', 2: 'Dikit', 3: 'Medyo', 4: 'Grabe', 5: 'Pinaka' },
        };
        return labels[language]?.[level] || labels.en[level];
    };

    const canProceed = (): boolean => {
        switch (step) {
            case 'body':
                return selectedRegions.length > 0;
            case 'pain':
                return painLevel > 0;
            case 'duration':
                return duration !== null;
            case 'confirm':
                return true;
            default:
                return false;
        }
    };

    return (
        <div className="fixed inset-0 bg-kids-background z-50 flex flex-col">
            {/* Header */}
            <div className="bg-kids-surface border-b-2 border-kids-primary/20 px-4 py-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-kids-text">{getStepTitle()}</h2>
                    {onCancel && (
                        <button
                            onClick={onCancel}
                            className="text-kids-textLight hover:text-kids-text p-2"
                        >
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    )}
                </div>

                {/* Progress dots */}
                <div className="flex justify-center gap-2 mt-3">
                    {(['body', 'pain', 'duration', 'confirm'] as Step[]).map((s, i) => (
                        <div
                            key={s}
                            className={`w-3 h-3 rounded-full transition-colors ${
                                step === s
                                    ? 'bg-kids-primary'
                                    : i < ['body', 'pain', 'duration', 'confirm'].indexOf(step)
                                    ? 'bg-kids-success'
                                    : 'bg-kids-textLight/30'
                            }`}
                        />
                    ))}
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4">
                {step === 'body' && (
                    <InteractiveBodyMap
                        selectedRegions={selectedRegions}
                        onRegionSelect={handleRegionSelect}
                        size="lg"
                    />
                )}

                {step === 'pain' && (
                    <div className="flex flex-col items-center pt-8">
                        <EmojiPainScale value={painLevel} onChange={setPainLevel} size="lg" />
                    </div>
                )}

                {step === 'duration' && (
                    <div className="flex flex-col items-center gap-4 pt-8">
                        <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
                            {durationOptions.map((opt, i) => (
                                <button
                                    key={i}
                                    onClick={() => setDuration(opt)}
                                    className={`
                                        p-4 rounded-2xl border-2 text-lg font-medium
                                        transition-all duration-200
                                        ${
                                            duration === opt
                                                ? 'bg-kids-primary text-white border-kids-primary'
                                                : 'bg-white text-kids-text border-kids-primary/30 hover:border-kids-primary'
                                        }
                                    `}
                                >
                                    {opt.label[language] || opt.label.en}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {step === 'confirm' && (
                    <div className="flex flex-col items-center gap-6 pt-8">
                        <div className="bg-white rounded-2xl p-6 shadow-lg w-full max-w-sm">
                            <h3 className="text-lg font-bold text-kids-text mb-4 text-center">
                                {language === 'fil'
                                    ? 'Ito ang sinabi mo:'
                                    : language === 'bcl'
                                    ? 'Ini an sinabi mo:'
                                    : 'You told me:'}
                            </h3>

                            <div className="space-y-3">
                                {/* Body parts */}
                                <div className="flex items-center gap-3">
                                    <span className="text-2xl">📍</span>
                                    <span className="text-lg">
                                        {selectedRegions.map((r) => getRegionLabel(r)).join(', ')}
                                    </span>
                                </div>

                                {/* Pain level */}
                                <div className="flex items-center gap-3">
                                    <span className="text-2xl">
                                        {painLevel === 1 ? '😊' : painLevel === 2 ? '🙂' : painLevel === 3 ? '😐' : painLevel === 4 ? '😢' : '😭'}
                                    </span>
                                    <span className="text-lg">{getPainLabel(painLevel)}</span>
                                </div>

                                {/* Duration */}
                                <div className="flex items-center gap-3">
                                    <span className="text-2xl">⏰</span>
                                    <span className="text-lg">
                                        {duration?.label[language] || duration?.label.en}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <p className="text-kids-textLight text-center">
                            {language === 'fil'
                                ? "I-tap 'Oo' kung tama, o 'Bumalik' para baguhin"
                                : language === 'bcl'
                                ? "I-tap 'Iyo' kun tama, o 'Bumalik' para baguhon"
                                : "Tap 'Yes' if correct, or 'Back' to change"}
                        </p>
                    </div>
                )}
            </div>

            {/* Footer buttons */}
            <div className="bg-kids-surface border-t-2 border-kids-primary/20 p-4 flex gap-3">
                {step !== 'body' && (
                    <button
                        onClick={handleBack}
                        className="flex-1 py-4 rounded-2xl bg-white border-2 border-kids-textLight/30 text-kids-text font-bold text-lg hover:bg-gray-50 transition-colors"
                    >
                        {language === 'fil' ? 'Bumalik' : language === 'bcl' ? 'Bumalik' : 'Back'}
                    </button>
                )}

                <button
                    onClick={handleNext}
                    disabled={!canProceed()}
                    className={`
                        flex-1 py-4 rounded-2xl font-bold text-lg
                        transition-all duration-200
                        ${
                            canProceed()
                                ? 'bg-kids-primary text-white hover:bg-kids-primary-dark shadow-lg'
                                : 'bg-kids-textLight/20 text-kids-textLight cursor-not-allowed'
                        }
                    `}
                >
                    {step === 'confirm'
                        ? language === 'fil'
                            ? 'Oo, tama!'
                            : language === 'bcl'
                            ? 'Iyo, tama!'
                            : 'Yes, correct!'
                        : language === 'fil'
                        ? 'Susunod'
                        : language === 'bcl'
                        ? 'Sunod'
                        : 'Next'}
                </button>
            </div>
        </div>
    );
}

export default VisualSymptomPicker;
