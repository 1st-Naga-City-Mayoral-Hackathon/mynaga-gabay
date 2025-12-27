'use client';

import {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback,
    ReactNode,
} from 'react';
import { useLanguage, Language } from './LanguageContext';
import {
    AgeGroup,
    MascotType,
    MascotState,
    ChildProfile,
    SupervisionContext,
    ChildModeSettings,
    GuardianConsent,
    AgeAdaptiveConfig,
    AGE_ADAPTIVE_DEFAULTS,
    MASCOT_CONFIGS,
} from '@mynaga/shared';

// Child-specific translations
const childTranslations: Record<Language, Record<string, string>> = {
    en: {
        // Greetings
        'kids.greeting.gabby': "Hi friend! I'm Gabby the carabao!",
        'kids.greeting.tala': "Hello little one! I'm Tala, your star friend!",
        'kids.greeting.bantay': "Greetings! I'm Bantay, your wise owl helper!",

        // Basic interactions
        'kids.howFeeling': 'How are you feeling today?',
        'kids.whereHurt': 'Can you show me where it hurts?',
        'kids.askGrownup': "Let's ask your mommy or daddy!",
        'kids.goodJob': 'Great job telling me!',
        'kids.itsOkay': "It's okay to feel that way.",
        'kids.tellMore': 'Can you tell me more?',

        // Pain scale
        'kids.pain.none': 'No hurt at all',
        'kids.pain.little': 'Hurts a little bit',
        'kids.pain.some': 'Hurts some',
        'kids.pain.lot': 'Hurts a lot',
        'kids.pain.worst': 'Hurts the most',

        // Body parts
        'kids.body.head': 'Head',
        'kids.body.throat': 'Throat',
        'kids.body.chest': 'Chest',
        'kids.body.tummy': 'Tummy',
        'kids.body.arms': 'Arms',
        'kids.body.legs': 'Legs',
        'kids.body.skin': 'Skin',
        'kids.body.back': 'Back',

        // Symptoms (child-friendly)
        'kids.symptom.headache': 'Ouchie in my head',
        'kids.symptom.tummyache': 'My tummy hurts',
        'kids.symptom.fever': 'I feel really hot',
        'kids.symptom.cough': 'I keep coughing',
        'kids.symptom.runnyNose': 'My nose is runny',
        'kids.symptom.soreThroat': 'My throat hurts',
        'kids.symptom.earache': 'My ear hurts',
        'kids.symptom.rash': 'I have itchy spots',
        'kids.symptom.tired': "I feel really tired",
        'kids.symptom.sad': 'I feel sad',
        'kids.symptom.scared': 'I feel scared',

        // Duration
        'kids.duration.justNow': 'Just started',
        'kids.duration.littleWhile': 'A little while',
        'kids.duration.allDay': 'All day',
        'kids.duration.yesterday': 'Since yesterday',
        'kids.duration.fewDays': 'For a few days',

        // Yes/No
        'kids.yes': 'Yes',
        'kids.no': 'No',
        'kids.maybe': 'Maybe',
        'kids.dontKnow': "I don't know",

        // Safety messages
        'kids.safety.getGrownup': "We need to tell a grown-up right away!",
        'kids.safety.callParent': "Let's call your mommy or daddy now.",
        'kids.safety.stayCalm': "You're doing great. Stay calm.",

        // Encouragement
        'kids.encourage.brave': "You're being so brave!",
        'kids.encourage.helpful': 'Thank you for telling me!',
        'kids.encourage.proud': "I'm proud of you for sharing!",

        // Mascot selection
        'kids.selectMascot': 'Choose your friend!',
        'kids.mascot.gabby.desc': 'A friendly carabao nurse',
        'kids.mascot.tala.desc': 'A magical star fairy',
        'kids.mascot.bantay.desc': 'A wise owl doctor',
    },
    fil: {
        // Greetings
        'kids.greeting.gabby': 'Kumusta kaibigan! Ako si Gabby ang kalabaw!',
        'kids.greeting.tala': 'Hello maliit na kaibigan! Ako si Tala, ang bituin mo!',
        'kids.greeting.bantay': 'Kumusta! Ako si Bantay, ang matalinong kuwago!',

        // Basic interactions
        'kids.howFeeling': 'Ano ang pakiramdam mo ngayon?',
        'kids.whereHurt': 'Saan masakit?',
        'kids.askGrownup': 'Tanungin natin si Mommy o Daddy!',
        'kids.goodJob': 'Magaling! Salamat sa pagsabi!',
        'kids.itsOkay': 'Okay lang yan.',
        'kids.tellMore': 'Pwede mo bang sabihin pa?',

        // Pain scale
        'kids.pain.none': 'Walang sakit',
        'kids.pain.little': 'Konting sakit',
        'kids.pain.some': 'Medyo masakit',
        'kids.pain.lot': 'Sobrang sakit',
        'kids.pain.worst': 'Pinakamasakit',

        // Body parts
        'kids.body.head': 'Ulo',
        'kids.body.throat': 'Lalamunan',
        'kids.body.chest': 'Dibdib',
        'kids.body.tummy': 'Tiyan',
        'kids.body.arms': 'Braso',
        'kids.body.legs': 'Binti',
        'kids.body.skin': 'Balat',
        'kids.body.back': 'Likod',

        // Symptoms
        'kids.symptom.headache': 'Masakit ang ulo ko',
        'kids.symptom.tummyache': 'Masakit ang tiyan ko',
        'kids.symptom.fever': 'Mainit ang pakiramdam ko',
        'kids.symptom.cough': 'Lagi akong umuubo',
        'kids.symptom.runnyNose': 'Tumutulo ang ilong ko',
        'kids.symptom.soreThroat': 'Masakit ang lalamunan ko',
        'kids.symptom.earache': 'Masakit ang tenga ko',
        'kids.symptom.rash': 'May makating singaw ako',
        'kids.symptom.tired': 'Sobrang pagod ako',
        'kids.symptom.sad': 'Malungkot ako',
        'kids.symptom.scared': 'Natatakot ako',

        // Duration
        'kids.duration.justNow': 'Ngayon lang',
        'kids.duration.littleWhile': 'Kanina pa',
        'kids.duration.allDay': 'Buong araw',
        'kids.duration.yesterday': 'Mula kahapon',
        'kids.duration.fewDays': 'Ilang araw na',

        // Yes/No
        'kids.yes': 'Oo',
        'kids.no': 'Hindi',
        'kids.maybe': 'Siguro',
        'kids.dontKnow': 'Hindi ko alam',

        // Safety
        'kids.safety.getGrownup': 'Kailangan nating sabihin sa isang matanda!',
        'kids.safety.callParent': 'Tawagan natin si Mommy o Daddy.',
        'kids.safety.stayCalm': 'Magaling ka. Kalma lang.',

        // Encouragement
        'kids.encourage.brave': 'Ang tapang mo!',
        'kids.encourage.helpful': 'Salamat sa pagsabi!',
        'kids.encourage.proud': 'Proud ako sayo!',

        // Mascot selection
        'kids.selectMascot': 'Piliin ang kaibigan mo!',
        'kids.mascot.gabby.desc': 'Mabait na kalabaw nurse',
        'kids.mascot.tala.desc': 'Mahiwagang bituin diwata',
        'kids.mascot.bantay.desc': 'Matalinong kuwago doktor',
    },
    bcl: {
        // Greetings
        'kids.greeting.gabby': 'Kumusta amigo! Ako si Gabby an karabaw!',
        'kids.greeting.tala': 'Kumusta sadit na amigo! Ako si Tala, an bitoon mo!',
        'kids.greeting.bantay': 'Kumusta! Ako si Bantay, an madunong na kuwago!',

        // Basic interactions
        'kids.howFeeling': 'Ano an namimidbid mo ngunyan?',
        'kids.whereHurt': 'Haen an masakit?',
        'kids.askGrownup': 'Haputon ta si Nanay o Tatay!',
        'kids.goodJob': 'Magayon! Salamat sa pagsabi!',
        'kids.itsOkay': 'Okey lang yan.',
        'kids.tellMore': 'Pwede mo pang sabihon?',

        // Pain scale
        'kids.pain.none': 'Mayong kulog',
        'kids.pain.little': 'Dikit na kulog',
        'kids.pain.some': 'Medyo makulog',
        'kids.pain.lot': 'Grabe na kulog',
        'kids.pain.worst': 'Pinakamakulog',

        // Body parts
        'kids.body.head': 'Payo',
        'kids.body.throat': 'Liog',
        'kids.body.chest': 'Daghan',
        'kids.body.tummy': 'Tulak',
        'kids.body.arms': 'Takyag',
        'kids.body.legs': 'Bitis',
        'kids.body.skin': 'Kublit',
        'kids.body.back': 'Likod',

        // Symptoms
        'kids.symptom.headache': 'Masakit an payo ko',
        'kids.symptom.tummyache': 'Masakit an tulak ko',
        'kids.symptom.fever': 'Mainit an hawak ko',
        'kids.symptom.cough': 'Pirmi akong nag-ubo',
        'kids.symptom.runnyNose': 'Nagtuturo an irong ko',
        'kids.symptom.soreThroat': 'Masakit an liog ko',
        'kids.symptom.earache': 'Masakit an talinga ko',
        'kids.symptom.rash': 'Igwa akong mataong mga butlig',
        'kids.symptom.tired': 'Grabe an kapagalan ko',
        'kids.symptom.sad': 'Mamundo ako',
        'kids.symptom.scared': 'Natatakot ako',

        // Duration
        'kids.duration.justNow': 'Ngunyan lang',
        'kids.duration.littleWhile': 'Kaina pa',
        'kids.duration.allDay': 'Bilog na aldaw',
        'kids.duration.yesterday': 'Puon kasuudma',
        'kids.duration.fewDays': 'Pirang aldaw na',

        // Yes/No
        'kids.yes': 'Iyo',
        'kids.no': 'Dai',
        'kids.maybe': 'Tibaad',
        'kids.dontKnow': 'Dai ko aram',

        // Safety
        'kids.safety.getGrownup': 'Kaipuhan tang sabihon sa sarong gurang!',
        'kids.safety.callParent': 'Apodon ta si Nanay o Tatay.',
        'kids.safety.stayCalm': 'Magayon ka. Kalma lang.',

        // Encouragement
        'kids.encourage.brave': 'Maisog ka!',
        'kids.encourage.helpful': 'Salamat sa pagsabi!',
        'kids.encourage.proud': 'Orgulyo ako saimo!',

        // Mascot selection
        'kids.selectMascot': 'Magpili nin amigo mo!',
        'kids.mascot.gabby.desc': 'Maboot na karabaw nurse',
        'kids.mascot.tala.desc': 'Mahiwaga na bitoon diwata',
        'kids.mascot.bantay.desc': 'Madunong na kuwago doktor',
    },
};

// Child vocabulary mappings (adult term -> child-friendly term)
const childVocabulary: Record<Language, Record<string, string>> = {
    en: {
        headache: 'ouchie in your head',
        fever: 'feeling really hot',
        nausea: 'feeling like throwing up',
        diarrhea: 'runny tummy',
        medication: 'medicine',
        physician: 'doctor',
        symptoms: 'how you feel',
        diagnosis: 'what might be wrong',
        prescription: 'medicine paper',
        injection: 'shot',
        examination: 'check-up',
    },
    fil: {
        sakit: 'masakit',
        lagnat: 'mainit ang katawan',
        pagduduwal: 'parang masusuka',
        pagtatae: 'masakit ang tiyan at tumutulo',
        gamot: 'gamot',
        doktor: 'doktor',
    },
    bcl: {
        helang: 'masakit',
        kalintura: 'mainit an hawak',
        pagsuka: 'arog na masusuka',
        pagtatae: 'masakit an tulak',
        bulong: 'bulong',
        doktor: 'doktor',
    },
};

export interface ChildModeContextType {
    // State
    isChildMode: boolean;
    settings: ChildModeSettings;
    ageGroup: AgeGroup | null;
    mascot: MascotType;
    mascotState: MascotState;
    adaptiveConfig: AgeAdaptiveConfig | null;

    // Actions
    enableChildMode: (profile: ChildProfile, consent: GuardianConsent) => void;
    disableChildMode: () => void;
    setMascot: (mascot: MascotType) => void;
    setMascotState: (state: MascotState) => void;
    updateSupervision: (supervision: SupervisionContext) => void;

    // Translations
    tk: (key: string) => string; // Child-specific translation
    getChildVocabulary: (term: string) => string;
    getMascotGreeting: () => string;
    getMascotConfig: () => typeof MASCOT_CONFIGS[MascotType];
}

const ChildModeContext = createContext<ChildModeContextType | undefined>(undefined);

const STORAGE_KEY = 'gabay-child-mode';

interface StoredChildModeData {
    enabled: boolean;
    profile?: ChildProfile;
    mascot: MascotType;
    supervision: SupervisionContext;
}

export function ChildModeProvider({ children }: { children: ReactNode }) {
    const { language } = useLanguage();

    const [isChildMode, setIsChildMode] = useState(false);
    const [settings, setSettings] = useState<ChildModeSettings>({
        enabled: false,
        supervision: {
            mode: 'parent_present',
            canEscalate: true,
            guardianPresent: true,
        },
    });
    const [mascot, setMascotState] = useState<MascotType>('gabby');
    const [mascotAnimState, setMascotAnimState] = useState<MascotState>('idle');

    // Load saved state on mount
    useEffect(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                const data: StoredChildModeData = JSON.parse(saved);
                if (data.enabled && data.profile) {
                    setIsChildMode(true);
                    setSettings({
                        enabled: true,
                        activeProfile: data.profile,
                        supervision: data.supervision,
                    });
                    setMascotState(data.mascot);
                }
            }
        } catch {
            // Ignore parse errors
        }
    }, []);

    // Save state changes
    useEffect(() => {
        if (isChildMode && settings.activeProfile) {
            const data: StoredChildModeData = {
                enabled: true,
                profile: settings.activeProfile,
                mascot,
                supervision: settings.supervision,
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } else {
            localStorage.removeItem(STORAGE_KEY);
        }
    }, [isChildMode, settings, mascot]);

    const enableChildMode = useCallback((profile: ChildProfile, consent: GuardianConsent) => {
        setIsChildMode(true);
        setSettings({
            enabled: true,
            activeProfile: profile,
            supervision: {
                mode: 'parent_present',
                canEscalate: true,
                guardianPresent: true,
                emergencyContact: consent.emergencyContact,
            },
            guardianConsent: consent,
        });
        setMascotState(profile.preferredMascot);
        setMascotAnimState('waving');

        // Reset to idle after greeting animation
        setTimeout(() => setMascotAnimState('idle'), 2000);
    }, []);

    const disableChildMode = useCallback(() => {
        setIsChildMode(false);
        setSettings({
            enabled: false,
            supervision: {
                mode: 'parent_present',
                canEscalate: true,
                guardianPresent: true,
            },
        });
        localStorage.removeItem(STORAGE_KEY);
    }, []);

    const setMascot = useCallback((newMascot: MascotType) => {
        setMascotState(newMascot);
    }, []);

    const updateSupervision = useCallback((supervision: SupervisionContext) => {
        setSettings((prev) => ({
            ...prev,
            supervision,
        }));
    }, []);

    // Get child-specific translation
    const tk = useCallback(
        (key: string): string => {
            return childTranslations[language]?.[key] || key;
        },
        [language]
    );

    // Get child-friendly vocabulary
    const getChildVocabulary = useCallback(
        (term: string): string => {
            const vocab = childVocabulary[language];
            return vocab?.[term.toLowerCase()] || term;
        },
        [language]
    );

    // Get mascot greeting based on current mascot and language
    const getMascotGreeting = useCallback((): string => {
        return tk(`kids.greeting.${mascot}`);
    }, [mascot, tk]);

    // Get mascot configuration
    const getMascotConfig = useCallback(() => {
        return MASCOT_CONFIGS[mascot];
    }, [mascot]);

    // Get age-adaptive configuration
    const adaptiveConfig = settings.activeProfile
        ? AGE_ADAPTIVE_DEFAULTS[settings.activeProfile.ageGroup]
        : null;

    const value: ChildModeContextType = {
        isChildMode,
        settings,
        ageGroup: settings.activeProfile?.ageGroup || null,
        mascot,
        mascotState: mascotAnimState,
        adaptiveConfig,
        enableChildMode,
        disableChildMode,
        setMascot,
        setMascotState: setMascotAnimState,
        updateSupervision,
        tk,
        getChildVocabulary,
        getMascotGreeting,
        getMascotConfig,
    };

    return (
        <ChildModeContext.Provider value={value}>
            {children}
        </ChildModeContext.Provider>
    );
}

export function useChildMode() {
    const context = useContext(ChildModeContext);
    if (context === undefined) {
        throw new Error('useChildMode must be used within a ChildModeProvider');
    }
    return context;
}

// Helper hook to check if we should show child-friendly UI
export function useIsChildUI() {
    const context = useContext(ChildModeContext);
    return context?.isChildMode ?? false;
}
