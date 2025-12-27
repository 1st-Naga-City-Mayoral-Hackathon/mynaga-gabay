'use client';

import { useRouter } from 'next/navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { useChildMode } from '@/contexts/ChildModeContext';
import { GabbyMascot, TalaMascot, BantayMascot } from '@/components/kids/mascots';

export default function KidsLandingPage() {
    const router = useRouter();
    const { language } = useLanguage();
    const { isChildMode } = useChildMode();

    // If already in child mode, redirect to chat
    if (isChildMode) {
        router.push('/kids/chat');
        return null;
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-kids-background to-kids-surface">
            {/* Hero Section */}
            <div className="px-6 py-12 text-center">
                {/* Mascots */}
                <div className="flex justify-center gap-4 mb-8">
                    <div className="transform -rotate-12">
                        <GabbyMascot state="waving" size="md" />
                    </div>
                    <div className="transform translate-y-4">
                        <TalaMascot state="happy" size="md" />
                    </div>
                    <div className="transform rotate-12">
                        <BantayMascot state="idle" size="md" />
                    </div>
                </div>

                {/* Title */}
                <h1 className="text-4xl font-bold text-kids-text mb-4">
                    {language === 'fil'
                        ? 'Gabay Kids'
                        : language === 'bcl'
                        ? 'Gabay Kids'
                        : 'Gabay Kids'}
                </h1>

                <p className="text-xl text-kids-textLight max-w-md mx-auto mb-8">
                    {language === 'fil'
                        ? 'Isang masayang kaibigan na tutulong sa mga bata na mag-share tungkol sa kanilang pakiramdam!'
                        : language === 'bcl'
                        ? 'Sarong maogmang amigo na matabang sa mga aki na mag-share manungod sa saindang pamidbid!'
                        : 'A friendly helper that helps kids share about how they feel!'}
                </p>

                {/* Start Button */}
                <button
                    onClick={() => router.push('/kids/setup')}
                    className="px-8 py-4 bg-kids-primary text-white font-bold text-xl rounded-2xl shadow-lg hover:bg-kids-primary-dark transform hover:scale-105 transition-all duration-200"
                >
                    {language === 'fil'
                        ? 'Magsimula!'
                        : language === 'bcl'
                        ? 'Magpuon!'
                        : 'Get Started!'}
                </button>
            </div>

            {/* Features */}
            <div className="px-6 py-8 max-w-lg mx-auto space-y-6">
                <h2 className="text-2xl font-bold text-kids-text text-center mb-6">
                    {language === 'fil'
                        ? 'Ano ang magagawa natin?'
                        : language === 'bcl'
                        ? 'Ano an magigibo ta?'
                        : 'What can we do?'}
                </h2>

                <div className="grid gap-4">
                    {/* Feature 1 */}
                    <div className="bg-white rounded-2xl p-5 shadow-md flex items-start gap-4">
                        <span className="text-3xl">💬</span>
                        <div>
                            <h3 className="font-bold text-kids-text">
                                {language === 'fil'
                                    ? 'Makipag-usap'
                                    : language === 'bcl'
                                    ? 'Makipag-istorya'
                                    : 'Chat'}
                            </h3>
                            <p className="text-kids-textLight text-sm">
                                {language === 'fil'
                                    ? 'I-share kung ano ang nararamdaman mo'
                                    : language === 'bcl'
                                    ? 'I-share kun ano an namimidbid mo'
                                    : 'Share how you feel'}
                            </p>
                        </div>
                    </div>

                    {/* Feature 2 */}
                    <div className="bg-white rounded-2xl p-5 shadow-md flex items-start gap-4">
                        <span className="text-3xl">👆</span>
                        <div>
                            <h3 className="font-bold text-kids-text">
                                {language === 'fil'
                                    ? 'I-tap kung saan masakit'
                                    : language === 'bcl'
                                    ? 'I-tap kun haen masakit'
                                    : 'Tap where it hurts'}
                            </h3>
                            <p className="text-kids-textLight text-sm">
                                {language === 'fil'
                                    ? 'Madali lang ipakita kung saan ang problema'
                                    : language === 'bcl'
                                    ? 'Madali lang ipahiling kun haen an problema'
                                    : 'Easy to show where the problem is'}
                            </p>
                        </div>
                    </div>

                    {/* Feature 3 */}
                    <div className="bg-white rounded-2xl p-5 shadow-md flex items-start gap-4">
                        <span className="text-3xl">👨‍👩‍👧</span>
                        <div>
                            <h3 className="font-bold text-kids-text">
                                {language === 'fil'
                                    ? 'Kasama ang mga magulang'
                                    : language === 'bcl'
                                    ? 'Kaiba an mga magurang'
                                    : 'With parents'}
                            </h3>
                            <p className="text-kids-textLight text-sm">
                                {language === 'fil'
                                    ? 'Tutulong tayo sa mga magulang para malaman kung ano ang kailangan'
                                    : language === 'bcl'
                                    ? 'Matabang kita sa mga magurang para maaram kun ano an kaipuhan'
                                    : "We'll help parents know what's needed"}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Parent Notice */}
            <div className="px-6 py-8 mt-8 bg-kids-surface border-t-2 border-kids-primary/20">
                <div className="max-w-lg mx-auto text-center">
                    <h3 className="font-bold text-kids-text mb-2">
                        {language === 'fil'
                            ? 'Para sa mga Magulang'
                            : language === 'bcl'
                            ? 'Para sa mga Magurang'
                            : 'For Parents'}
                    </h3>
                    <p className="text-kids-textLight text-sm">
                        {language === 'fil'
                            ? 'Kailangan ng sign-in at consent ng magulang o guardian bago magamit ang Kids Mode. Ang lahat ng session ay maaaring i-review sa Guardian Dashboard.'
                            : language === 'bcl'
                            ? 'Kaipuhan nin sign-in asin consent kan magurang o guardian bago magamit an Kids Mode. An gabos na session pwedeng i-review sa Guardian Dashboard.'
                            : 'Parent or guardian sign-in and consent is required before using Kids Mode. All sessions can be reviewed in the Guardian Dashboard.'}
                    </p>
                </div>
            </div>
        </div>
    );
}
