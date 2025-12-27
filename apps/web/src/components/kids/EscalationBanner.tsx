'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import type { EscalationLevel } from '@mynaga/shared';

interface EscalationBannerProps {
    level: EscalationLevel;
    onDismiss: () => void;
    childName?: string;
}

export function EscalationBanner({ level, onDismiss, childName }: EscalationBannerProps) {
    const { language } = useLanguage();

    const getContent = () => {
        const name = childName || (language === 'fil' ? 'Bata' : language === 'bcl' ? 'Aki' : 'Child');

        switch (level) {
            case 'emergency':
                return {
                    bg: 'bg-red-600',
                    icon: '🚨',
                    title:
                        language === 'fil'
                            ? 'EMERGENCY - Kailangan ng tulong agad!'
                            : language === 'bcl'
                            ? 'EMERGENCY - Kaipuhan nin tabang tulos!'
                            : 'EMERGENCY - Help needed now!',
                    message:
                        language === 'fil'
                            ? `Si ${name} ay nangangailangan ng agarang tulong. Tumawag ng matanda o emergency services.`
                            : language === 'bcl'
                            ? `Si ${name} nangangaipo nin tulos na tabang. Mag-apod nin gurang o emergency services.`
                            : `${name} needs immediate help. Get an adult or call emergency services.`,
                    showEmergencyNumbers: true,
                };
            case 'high':
                return {
                    bg: 'bg-orange-500',
                    icon: '⚠️',
                    title:
                        language === 'fil'
                            ? 'Kailangan ng atensyon agad'
                            : language === 'bcl'
                            ? 'Kaipuhan nin atensyon tulos'
                            : 'Needs attention now',
                    message:
                        language === 'fil'
                            ? `Si ${name} ay nag-report ng sintomas na dapat malaman ng matanda.`
                            : language === 'bcl'
                            ? `Si ${name} nagreport nin sintomas na dapat aramon kan gurang.`
                            : `${name} reported symptoms that a grown-up should know about.`,
                    showEmergencyNumbers: false,
                };
            case 'moderate':
                return {
                    bg: 'bg-yellow-500',
                    icon: '📢',
                    title:
                        language === 'fil'
                            ? 'Paalala sa Magulang'
                            : language === 'bcl'
                            ? 'Pagirumdom sa Magurang'
                            : 'Parent Notice',
                    message:
                        language === 'fil'
                            ? `Si ${name} ay may ibinabahagi tungkol sa pakiramdam niya. Mabuting tignan siya.`
                            : language === 'bcl'
                            ? `Si ${name} may ibinabareta manungod sa pamidbid niya. Maray na hilingon siya.`
                            : `${name} shared something about how they feel. It would be good to check on them.`,
                    showEmergencyNumbers: false,
                };
            default:
                return null;
        }
    };

    const content = getContent();
    if (!content) return null;

    return (
        <div className={`${content.bg} text-white px-4 py-3 shadow-lg`}>
            <div className="flex items-start gap-3">
                <span className="text-2xl flex-shrink-0">{content.icon}</span>
                <div className="flex-1">
                    <h3 className="font-bold text-lg">{content.title}</h3>
                    <p className="text-sm opacity-90 mt-1">{content.message}</p>

                    {content.showEmergencyNumbers && (
                        <div className="mt-3 flex flex-wrap gap-3">
                            <a
                                href="tel:911"
                                className="px-4 py-2 bg-white text-red-600 rounded-lg font-bold flex items-center gap-2 hover:bg-red-50 transition-colors"
                            >
                                <span>📞</span>
                                <span>911</span>
                            </a>
                            <a
                                href="tel:143"
                                className="px-4 py-2 bg-white text-red-600 rounded-lg font-bold flex items-center gap-2 hover:bg-red-50 transition-colors"
                            >
                                <span>📞</span>
                                <span>143 (Red Cross)</span>
                            </a>
                        </div>
                    )}
                </div>

                {level !== 'emergency' && (
                    <button
                        onClick={onDismiss}
                        className="flex-shrink-0 p-1 hover:bg-white/20 rounded-full transition-colors"
                        aria-label="Dismiss"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    </button>
                )}
            </div>
        </div>
    );
}

export default EscalationBanner;
