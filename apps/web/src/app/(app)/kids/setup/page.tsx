'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useChildMode } from '@/contexts/ChildModeContext';
import { MascotSelector } from '@/components/kids/mascots';
import type { AgeGroup, MascotType, ChildProfile, GuardianConsent, EmergencyContact } from '@mynaga/shared';

type SetupStep = 'auth' | 'consent' | 'profile' | 'mascot' | 'emergency' | 'complete';

export default function KidsSetupPage() {
    const router = useRouter();
    const { data: session, status } = useSession();
    const { language, t } = useLanguage();
    const { enableChildMode } = useChildMode();

    const [step, setStep] = useState<SetupStep>(status === 'authenticated' ? 'consent' : 'auth');
    const [consentAgreed, setConsentAgreed] = useState(false);
    const [childName, setChildName] = useState('');
    const [ageGroup, setAgeGroup] = useState<AgeGroup>('young_child');
    const [selectedMascot, setSelectedMascot] = useState<MascotType>('gabby');
    const [emergencyContact, setEmergencyContact] = useState<Partial<EmergencyContact>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Update step when auth status changes
    if (status === 'authenticated' && step === 'auth') {
        setStep('consent');
    }

    const handleNext = useCallback(() => {
        const steps: SetupStep[] = ['auth', 'consent', 'profile', 'mascot', 'emergency', 'complete'];
        const currentIndex = steps.indexOf(step);
        if (currentIndex < steps.length - 1) {
            setStep(steps[currentIndex + 1]);
        }
    }, [step]);

    const handleBack = useCallback(() => {
        const steps: SetupStep[] = ['auth', 'consent', 'profile', 'mascot', 'emergency', 'complete'];
        const currentIndex = steps.indexOf(step);
        if (currentIndex > 0) {
            setStep(steps[currentIndex - 1]);
        }
    }, [step]);

    const handleComplete = useCallback(async () => {
        if (!session?.user?.id) return;

        setIsSubmitting(true);
        try {
            // Create child profile
            const profile: ChildProfile = {
                id: crypto.randomUUID(),
                preferredName: childName,
                ageGroup,
                guardianUserId: session.user.id,
                preferredMascot: selectedMascot,
                preferredLanguage: language,
                voiceEnabled: true,
                createdAt: new Date(),
                updatedAt: new Date(),
            };

            // Create consent record
            const consent: GuardianConsent = {
                id: crypto.randomUUID(),
                childProfileId: profile.id,
                guardianUserId: session.user.id,
                consentVersion: '1.0',
                consentDate: new Date(),
                dataCollectionAgreed: consentAgreed,
                emergencyContactProvided: Boolean(emergencyContact.phone),
                emergencyContact: emergencyContact as EmergencyContact,
            };

            // Save to backend (TODO: implement API endpoint)
            // await fetch('/api/kids/profile', {
            //     method: 'POST',
            //     body: JSON.stringify({ profile, consent }),
            // });

            // Enable child mode
            enableChildMode(profile, consent);

            // Navigate to kids chat
            router.push('/kids/chat');
        } catch (error) {
            console.error('Failed to create child profile:', error);
        } finally {
            setIsSubmitting(false);
        }
    }, [
        session,
        childName,
        ageGroup,
        selectedMascot,
        language,
        consentAgreed,
        emergencyContact,
        enableChildMode,
        router,
    ]);

    const getTitle = (): string => {
        const titles: Record<string, Record<SetupStep, string>> = {
            en: {
                auth: 'Guardian Sign In Required',
                consent: 'Parent/Guardian Consent',
                profile: "Child's Profile",
                mascot: 'Choose a Friend',
                emergency: 'Emergency Contact',
                complete: 'All Set!',
            },
            fil: {
                auth: 'Kailangan ng Sign In ng Magulang',
                consent: 'Pahintulot ng Magulang',
                profile: 'Profile ng Bata',
                mascot: 'Pumili ng Kaibigan',
                emergency: 'Emergency Contact',
                complete: 'Handa na!',
            },
            bcl: {
                auth: 'Kaipuhan nin Sign In kan Magurang',
                consent: 'Pagtugot kan Magurang',
                profile: 'Profile kan Aki',
                mascot: 'Magpili nin Amigo',
                emergency: 'Emergency Contact',
                complete: 'Andam na!',
            },
        };
        return titles[language]?.[step] || titles.en[step];
    };

    return (
        <div className="min-h-screen bg-kids-background">
            {/* Header */}
            <div className="bg-kids-surface border-b-2 border-kids-primary/20 px-4 py-4">
                <h1 className="text-2xl font-bold text-kids-text text-center">{getTitle()}</h1>

                {/* Progress indicator */}
                <div className="flex justify-center gap-2 mt-4">
                    {(['consent', 'profile', 'mascot', 'emergency'] as SetupStep[]).map((s, i) => (
                        <div
                            key={s}
                            className={`w-3 h-3 rounded-full transition-colors ${
                                step === s
                                    ? 'bg-kids-primary'
                                    : ['consent', 'profile', 'mascot', 'emergency'].indexOf(step) > i
                                    ? 'bg-kids-success'
                                    : 'bg-kids-textLight/30'
                            }`}
                        />
                    ))}
                </div>
            </div>

            {/* Content */}
            <div className="max-w-lg mx-auto p-6">
                {/* Auth Step */}
                {step === 'auth' && (
                    <div className="text-center space-y-6">
                        <p className="text-kids-text text-lg">
                            {language === 'fil'
                                ? 'Kailangan mag-sign in ang magulang o guardian bago ma-setup ang Kids Mode.'
                                : language === 'bcl'
                                ? 'Kaipuhan mag-sign in an magurang o guardian bago ma-setup an Kids Mode.'
                                : 'A parent or guardian must sign in before setting up Kids Mode.'}
                        </p>
                        <button
                            onClick={() => router.push('/login?callbackUrl=/kids/setup')}
                            className="px-8 py-4 bg-kids-primary text-white font-bold text-lg rounded-2xl shadow-lg hover:bg-kids-primary-dark transition-colors"
                        >
                            {t('auth.signin')}
                        </button>
                    </div>
                )}

                {/* Consent Step */}
                {step === 'consent' && (
                    <div className="space-y-6">
                        <div className="bg-white rounded-2xl p-6 shadow-lg">
                            <h3 className="font-bold text-lg text-kids-text mb-4">
                                {language === 'fil'
                                    ? 'Tungkol sa Kids Mode'
                                    : language === 'bcl'
                                    ? 'Manungod sa Kids Mode'
                                    : 'About Kids Mode'}
                            </h3>

                            <ul className="space-y-3 text-kids-text">
                                <li className="flex items-start gap-3">
                                    <span className="text-xl">🛡️</span>
                                    <span>
                                        {language === 'fil'
                                            ? 'Ligtas na environment para sa mga bata para makipag-usap tungkol sa kalusugan'
                                            : language === 'bcl'
                                            ? 'Ligtas na environment para sa mga aki para makipag-istorya manungod sa salud'
                                            : 'Safe environment for children to talk about health'}
                                    </span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="text-xl">👨‍👩‍👧</span>
                                    <span>
                                        {language === 'fil'
                                            ? 'Palaging ina-involve ang mga magulang para sa mga health decisions'
                                            : language === 'bcl'
                                            ? 'Pirmi pig-iinvolve an mga magurang para sa mga health decisions'
                                            : 'Parents are always involved in health decisions'}
                                    </span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="text-xl">🚨</span>
                                    <span>
                                        {language === 'fil'
                                            ? 'Aabisuhan ka agad kung may nakabahala na sintomas'
                                            : language === 'bcl'
                                            ? 'Aabisaran ka tulos kun may nakababahala na sintomas'
                                            : 'You will be notified immediately for concerning symptoms'}
                                    </span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="text-xl">🔒</span>
                                    <span>
                                        {language === 'fil'
                                            ? 'Session data ay awtomatikong made-delete pagkatapos ng 30 araw'
                                            : language === 'bcl'
                                            ? 'Session data awtomatiko na made-delete pagkatapos nin 30 aldaw'
                                            : 'Session data is automatically deleted after 30 days'}
                                    </span>
                                </li>
                            </ul>
                        </div>

                        <label className="flex items-start gap-3 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={consentAgreed}
                                onChange={(e) => setConsentAgreed(e.target.checked)}
                                className="mt-1 w-5 h-5 text-kids-primary rounded focus:ring-kids-primary"
                            />
                            <span className="text-kids-text">
                                {language === 'fil'
                                    ? 'Nabasa ko at sumasang-ayon ako sa Kids Mode privacy policy at terms of use.'
                                    : language === 'bcl'
                                    ? 'Nabasa ko asin umayon ako sa Kids Mode privacy policy asin terms of use.'
                                    : 'I have read and agree to the Kids Mode privacy policy and terms of use.'}
                            </span>
                        </label>

                        <button
                            onClick={handleNext}
                            disabled={!consentAgreed}
                            className={`
                                w-full py-4 rounded-2xl font-bold text-lg transition-all
                                ${
                                    consentAgreed
                                        ? 'bg-kids-primary text-white shadow-lg hover:bg-kids-primary-dark'
                                        : 'bg-kids-textLight/20 text-kids-textLight cursor-not-allowed'
                                }
                            `}
                        >
                            {language === 'fil' ? 'Susunod' : language === 'bcl' ? 'Sunod' : 'Next'}
                        </button>
                    </div>
                )}

                {/* Profile Step */}
                {step === 'profile' && (
                    <div className="space-y-6">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-kids-text font-medium mb-2">
                                    {language === 'fil'
                                        ? 'Pangalan o palayaw ng bata'
                                        : language === 'bcl'
                                        ? 'Pangaran o palayaw kan aki'
                                        : "Child's name or nickname"}
                                </label>
                                <input
                                    type="text"
                                    value={childName}
                                    onChange={(e) => setChildName(e.target.value)}
                                    placeholder={
                                        language === 'fil'
                                            ? 'hal. Juan, Ate, Bunso'
                                            : language === 'bcl'
                                            ? 'hal. Juan, Ate, Bunso'
                                            : 'e.g. Juan, Kiddo, Sweetie'
                                    }
                                    className="w-full px-4 py-3 rounded-xl border-2 border-kids-primary/30 focus:border-kids-primary focus:outline-none text-lg"
                                />
                            </div>

                            <div>
                                <label className="block text-kids-text font-medium mb-2">
                                    {language === 'fil'
                                        ? 'Edad ng bata'
                                        : language === 'bcl'
                                        ? 'Edad kan aki'
                                        : "Child's age group"}
                                </label>
                                <div className="grid grid-cols-3 gap-3">
                                    {([
                                        { value: 'toddler', label: { en: '2-4 years', fil: '2-4 taon', bcl: '2-4 taon' } },
                                        { value: 'young_child', label: { en: '5-8 years', fil: '5-8 taon', bcl: '5-8 taon' } },
                                        { value: 'preteen', label: { en: '9-12 years', fil: '9-12 taon', bcl: '9-12 taon' } },
                                    ] as { value: AgeGroup; label: Record<string, string> }[]).map((age) => (
                                        <button
                                            key={age.value}
                                            onClick={() => setAgeGroup(age.value)}
                                            className={`
                                                py-3 px-4 rounded-xl border-2 text-center font-medium transition-all
                                                ${
                                                    ageGroup === age.value
                                                        ? 'bg-kids-primary text-white border-kids-primary'
                                                        : 'bg-white text-kids-text border-kids-primary/30 hover:border-kids-primary'
                                                }
                                            `}
                                        >
                                            {age.label[language] || age.label.en}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={handleBack}
                                className="flex-1 py-4 rounded-2xl bg-white border-2 border-kids-textLight/30 text-kids-text font-bold text-lg"
                            >
                                {language === 'fil' ? 'Bumalik' : language === 'bcl' ? 'Bumalik' : 'Back'}
                            </button>
                            <button
                                onClick={handleNext}
                                disabled={!childName.trim()}
                                className={`
                                    flex-1 py-4 rounded-2xl font-bold text-lg transition-all
                                    ${
                                        childName.trim()
                                            ? 'bg-kids-primary text-white shadow-lg hover:bg-kids-primary-dark'
                                            : 'bg-kids-textLight/20 text-kids-textLight cursor-not-allowed'
                                    }
                                `}
                            >
                                {language === 'fil' ? 'Susunod' : language === 'bcl' ? 'Sunod' : 'Next'}
                            </button>
                        </div>
                    </div>
                )}

                {/* Mascot Step */}
                {step === 'mascot' && (
                    <div className="space-y-6">
                        <MascotSelector
                            selectedMascot={selectedMascot}
                            onSelect={setSelectedMascot}
                        />

                        <div className="flex gap-3">
                            <button
                                onClick={handleBack}
                                className="flex-1 py-4 rounded-2xl bg-white border-2 border-kids-textLight/30 text-kids-text font-bold text-lg"
                            >
                                {language === 'fil' ? 'Bumalik' : language === 'bcl' ? 'Bumalik' : 'Back'}
                            </button>
                            <button
                                onClick={handleNext}
                                className="flex-1 py-4 rounded-2xl bg-kids-primary text-white font-bold text-lg shadow-lg hover:bg-kids-primary-dark transition-colors"
                            >
                                {language === 'fil' ? 'Susunod' : language === 'bcl' ? 'Sunod' : 'Next'}
                            </button>
                        </div>
                    </div>
                )}

                {/* Emergency Contact Step */}
                {step === 'emergency' && (
                    <div className="space-y-6">
                        <div className="bg-white rounded-2xl p-6 shadow-lg space-y-4">
                            <p className="text-kids-textLight text-sm">
                                {language === 'fil'
                                    ? 'Ito ang kontakin namin kung may emergency o nakakabahalang sintomas.'
                                    : language === 'bcl'
                                    ? 'Ini an kokontak mi kun may emergency o nakababahala na sintomas.'
                                    : "We'll contact this person for emergencies or concerning symptoms."}
                            </p>

                            <div>
                                <label className="block text-kids-text font-medium mb-2">
                                    {language === 'fil' ? 'Pangalan' : language === 'bcl' ? 'Pangaran' : 'Name'}
                                </label>
                                <input
                                    type="text"
                                    value={emergencyContact.name || ''}
                                    onChange={(e) =>
                                        setEmergencyContact((prev) => ({ ...prev, name: e.target.value }))
                                    }
                                    className="w-full px-4 py-3 rounded-xl border-2 border-kids-primary/30 focus:border-kids-primary focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-kids-text font-medium mb-2">
                                    {language === 'fil'
                                        ? 'Relasyon sa bata'
                                        : language === 'bcl'
                                        ? 'Relasyon sa aki'
                                        : 'Relationship to child'}
                                </label>
                                <select
                                    value={emergencyContact.relationship || ''}
                                    onChange={(e) =>
                                        setEmergencyContact((prev) => ({ ...prev, relationship: e.target.value }))
                                    }
                                    className="w-full px-4 py-3 rounded-xl border-2 border-kids-primary/30 focus:border-kids-primary focus:outline-none"
                                >
                                    <option value="">
                                        {language === 'fil' ? 'Pumili...' : language === 'bcl' ? 'Magpili...' : 'Select...'}
                                    </option>
                                    <option value="mother">{language === 'fil' ? 'Nanay' : language === 'bcl' ? 'Nanay' : 'Mother'}</option>
                                    <option value="father">{language === 'fil' ? 'Tatay' : language === 'bcl' ? 'Tatay' : 'Father'}</option>
                                    <option value="guardian">Guardian</option>
                                    <option value="grandparent">
                                        {language === 'fil' ? 'Lolo/Lola' : language === 'bcl' ? 'Lolo/Lola' : 'Grandparent'}
                                    </option>
                                    <option value="other">
                                        {language === 'fil' ? 'Iba pa' : language === 'bcl' ? 'Iba pa' : 'Other'}
                                    </option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-kids-text font-medium mb-2">
                                    {language === 'fil' ? 'Numero ng telepono' : language === 'bcl' ? 'Numero nin telepono' : 'Phone number'}
                                </label>
                                <input
                                    type="tel"
                                    value={emergencyContact.phone || ''}
                                    onChange={(e) =>
                                        setEmergencyContact((prev) => ({ ...prev, phone: e.target.value }))
                                    }
                                    placeholder="+63 9XX XXX XXXX"
                                    className="w-full px-4 py-3 rounded-xl border-2 border-kids-primary/30 focus:border-kids-primary focus:outline-none"
                                />
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={handleBack}
                                className="flex-1 py-4 rounded-2xl bg-white border-2 border-kids-textLight/30 text-kids-text font-bold text-lg"
                            >
                                {language === 'fil' ? 'Bumalik' : language === 'bcl' ? 'Bumalik' : 'Back'}
                            </button>
                            <button
                                onClick={handleComplete}
                                disabled={isSubmitting || !emergencyContact.phone}
                                className={`
                                    flex-1 py-4 rounded-2xl font-bold text-lg transition-all
                                    ${
                                        emergencyContact.phone && !isSubmitting
                                            ? 'bg-kids-success text-white shadow-lg hover:bg-kids-success-dark'
                                            : 'bg-kids-textLight/20 text-kids-textLight cursor-not-allowed'
                                    }
                                `}
                            >
                                {isSubmitting
                                    ? '...'
                                    : language === 'fil'
                                    ? 'Tapos na!'
                                    : language === 'bcl'
                                    ? 'Tapos na!'
                                    : 'Complete!'}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
