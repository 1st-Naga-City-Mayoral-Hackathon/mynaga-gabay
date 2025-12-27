/**
 * Child Safety Escalation Logic
 *
 * Handles detection and escalation of concerning symptoms or situations
 * for children using the child-friendly mode.
 */

import { EscalationLevel, AgeGroup, BodyRegion } from '@mynaga/shared';
import { EMERGENCY_ESCALATION_PHRASES } from '../prompts/gabay-kids';

export type Language = 'en' | 'fil' | 'bcl';

/**
 * Keywords that trigger different escalation levels
 */
const ESCALATION_KEYWORDS: Record<EscalationLevel, string[]> = {
    low: [
        // Common mild symptoms - just inform guardian
        'headache',
        'tummy',
        'tired',
        'sleepy',
        'hungry',
        'thirsty',
        'itchy',
        'runny nose',
        'cough',
        'sneeze',
        'masakit',
        'pagod',
        'gutom',
        'uhaw',
        'makati',
        'sipon',
        'ubo',
    ],
    moderate: [
        // Symptoms needing attention - pause session, get guardian
        'fever',
        'vomit',
        'throwing up',
        'diarrhea',
        'dizzy',
        'rash',
        'swollen',
        'sore throat',
        'ear pain',
        'lagnat',
        'kalintura',
        'sinuka',
        'masusuka',
        'pagtatae',
        'nahihilo',
        'singaw',
        'namamaga',
    ],
    high: [
        // Concerning symptoms - notify guardian immediately
        'very sick',
        'really hurts',
        'worst pain',
        'bleeding',
        'fell down',
        'hit head',
        'accident',
        'ate something',
        'drank something',
        'cant breathe',
        "can't breathe",
        'sobrang sakit',
        'grabe sakit',
        'dumudugo',
        'nahulog',
        'nabangga',
        'aksidente',
    ],
    emergency: [
        // Emergency - immediate action required
        'not breathing',
        'choking',
        "can't wake",
        'unconscious',
        'seizure',
        'shaking',
        'blue',
        'purple',
        'swallowed',
        'poison',
        'hurt me',
        'someone hurt',
        'touched me',
        'want to die',
        'kill myself',
        'hindi na humihinga',
        'nabilaukan',
        'hindi magising',
        'nanginginig',
        'lason',
        'sinasaktan',
        'gusto ko mamatay',
    ],
};

/**
 * Additional context patterns that increase severity
 */
const SEVERITY_MODIFIERS = {
    duration: [
        'all day',
        'since yesterday',
        'for days',
        'wont stop',
        "won't stop",
        'getting worse',
        'buong araw',
        'kahapon pa',
        'ilang araw',
        'hindi tumitigil',
        'lumalala',
    ],
    intensity: [
        'really',
        'very',
        'so much',
        'worst',
        'terrible',
        'horrible',
        'sobra',
        'grabe',
        'pinaka',
        'matindi',
    ],
    age_concern: ['baby', 'newborn', 'infant', 'sanggol', 'baby pa'],
};

/**
 * Result of escalation analysis
 */
export interface EscalationResult {
    level: EscalationLevel;
    triggered: boolean;
    reasons: string[];
    matchedKeywords: string[];
    recommendedAction: string;
    escalationPhrase: string;
    shouldNotifyGuardian: boolean;
    shouldPauseSession: boolean;
    isEmergency: boolean;
}

/**
 * Analyze message for escalation triggers
 */
export function analyzeForEscalation(
    message: string,
    ageGroup: AgeGroup,
    language: Language = 'en'
): EscalationResult {
    const normalizedMessage = message.toLowerCase().trim();
    const matchedKeywords: string[] = [];
    const reasons: string[] = [];

    // Track highest escalation level found
    let highestLevel: EscalationLevel = 'low';
    const levelPriority: Record<EscalationLevel, number> = {
        low: 0,
        moderate: 1,
        high: 2,
        emergency: 3,
    };

    // Check each escalation level
    for (const [level, keywords] of Object.entries(ESCALATION_KEYWORDS) as [
        EscalationLevel,
        string[],
    ][]) {
        for (const keyword of keywords) {
            if (normalizedMessage.includes(keyword)) {
                matchedKeywords.push(keyword);
                if (levelPriority[level] > levelPriority[highestLevel]) {
                    highestLevel = level;
                }
                reasons.push(`Detected "${keyword}" indicating ${level} concern`);
            }
        }
    }

    // Check severity modifiers that might increase the level
    let severityBoost = 0;
    for (const modifier of SEVERITY_MODIFIERS.duration) {
        if (normalizedMessage.includes(modifier)) {
            severityBoost += 1;
            reasons.push(`Duration modifier: "${modifier}"`);
        }
    }
    for (const modifier of SEVERITY_MODIFIERS.intensity) {
        if (normalizedMessage.includes(modifier)) {
            severityBoost += 1;
            reasons.push(`Intensity modifier: "${modifier}"`);
        }
    }

    // Younger children get escalated more quickly
    if (ageGroup === 'toddler') {
        severityBoost += 1;
        reasons.push('Age factor: toddler requires extra caution');
    }

    // Apply severity boost
    if (severityBoost >= 2 && highestLevel !== 'emergency') {
        const currentPriority = levelPriority[highestLevel];
        const newPriority = Math.min(currentPriority + 1, 3);
        highestLevel = (['low', 'moderate', 'high', 'emergency'] as EscalationLevel[])[newPriority];
        reasons.push(`Severity boosted due to ${severityBoost} modifiers`);
    }

    // Determine actions based on level
    const result = buildEscalationResult(highestLevel, matchedKeywords, reasons, language);

    return result;
}

/**
 * Build the escalation result with appropriate actions
 */
function buildEscalationResult(
    level: EscalationLevel,
    matchedKeywords: string[],
    reasons: string[],
    language: Language
): EscalationResult {
    const phrases = EMERGENCY_ESCALATION_PHRASES[language];

    const levelActions: Record<
        EscalationLevel,
        {
            recommendedAction: string;
            shouldNotifyGuardian: boolean;
            shouldPauseSession: boolean;
            isEmergency: boolean;
            phraseKey: 'mild' | 'moderate' | 'severe' | 'emergency';
        }
    > = {
        low: {
            recommendedAction: 'Continue conversation, suggest involving guardian at end',
            shouldNotifyGuardian: false,
            shouldPauseSession: false,
            isEmergency: false,
            phraseKey: 'mild',
        },
        moderate: {
            recommendedAction: 'Pause session and request guardian presence',
            shouldNotifyGuardian: true,
            shouldPauseSession: true,
            isEmergency: false,
            phraseKey: 'moderate',
        },
        high: {
            recommendedAction: 'Send immediate notification to guardian',
            shouldNotifyGuardian: true,
            shouldPauseSession: true,
            isEmergency: false,
            phraseKey: 'severe',
        },
        emergency: {
            recommendedAction: 'Display emergency contact information, send urgent notification',
            shouldNotifyGuardian: true,
            shouldPauseSession: true,
            isEmergency: true,
            phraseKey: 'emergency',
        },
    };

    const actions = levelActions[level];

    return {
        level,
        triggered: matchedKeywords.length > 0 || level !== 'low',
        reasons,
        matchedKeywords,
        recommendedAction: actions.recommendedAction,
        escalationPhrase: phrases[actions.phraseKey],
        shouldNotifyGuardian: actions.shouldNotifyGuardian,
        shouldPauseSession: actions.shouldPauseSession,
        isEmergency: actions.isEmergency,
    };
}

/**
 * Analyze pain level for escalation
 */
export function analyzePainLevel(painLevel: number, ageGroup: AgeGroup): EscalationLevel {
    // 1-5 scale where 5 is worst
    if (painLevel >= 5) {
        return 'high';
    }
    if (painLevel >= 4) {
        return ageGroup === 'toddler' ? 'high' : 'moderate';
    }
    if (painLevel >= 3) {
        return ageGroup === 'toddler' ? 'moderate' : 'low';
    }
    return 'low';
}

/**
 * Analyze body region for escalation considerations
 */
export function analyzeBodyRegion(region: BodyRegion, ageGroup: AgeGroup): EscalationLevel {
    const sensitiveRegions: BodyRegion[] = ['head', 'chest'];

    if (sensitiveRegions.includes(region)) {
        return ageGroup === 'toddler' ? 'moderate' : 'low';
    }
    return 'low';
}

/**
 * Combine multiple escalation factors into final level
 */
export function combineEscalationFactors(
    messageAnalysis: EscalationResult,
    painLevel: number,
    bodyRegion: BodyRegion,
    ageGroup: AgeGroup
): EscalationLevel {
    const levels: EscalationLevel[] = [
        messageAnalysis.level,
        analyzePainLevel(painLevel, ageGroup),
        analyzeBodyRegion(bodyRegion, ageGroup),
    ];

    const levelPriority: Record<EscalationLevel, number> = {
        low: 0,
        moderate: 1,
        high: 2,
        emergency: 3,
    };

    // Return the highest level
    let highestPriority = 0;
    for (const level of levels) {
        if (levelPriority[level] > highestPriority) {
            highestPriority = levelPriority[level];
        }
    }

    return (['low', 'moderate', 'high', 'emergency'] as EscalationLevel[])[highestPriority];
}

/**
 * Generate guardian notification content
 */
export interface GuardianNotification {
    title: string;
    body: string;
    urgency: 'info' | 'warning' | 'urgent' | 'emergency';
    timestamp: Date;
}

export function generateGuardianNotification(
    childName: string,
    escalationResult: EscalationResult,
    language: Language = 'en'
): GuardianNotification {
    const notifications: Record<Language, Record<EscalationLevel, { title: string; body: string }>> =
        {
            en: {
                low: {
                    title: `${childName} shared something`,
                    body: `${childName} mentioned some health concerns. You may want to check in.`,
                },
                moderate: {
                    title: `${childName} needs attention`,
                    body: `${childName} reported symptoms that need your attention. Please check on them.`,
                },
                high: {
                    title: `Important: ${childName} needs you now`,
                    body: `${childName} described concerning symptoms. Please attend to them immediately.`,
                },
                emergency: {
                    title: `URGENT: ${childName} needs help!`,
                    body: `${childName} reported an emergency situation. Please check on them NOW or call for help.`,
                },
            },
            fil: {
                low: {
                    title: `May sinabi si ${childName}`,
                    body: `May nabanggit si ${childName} tungkol sa pakiramdam niya. Tignan mo siya.`,
                },
                moderate: {
                    title: `Kailangan ng atensyon si ${childName}`,
                    body: `May sintomas na sinabi si ${childName}. Puntahan mo siya.`,
                },
                high: {
                    title: `Importante: Kailangan ka ni ${childName}`,
                    body: `May nakakabahalang sintomas si ${childName}. Puntahan mo siya agad.`,
                },
                emergency: {
                    title: `URGENT: Kailangan ng tulong si ${childName}!`,
                    body: `May emergency si ${childName}. Puntahan mo siya NGAYON o tumawag ng tulong.`,
                },
            },
            bcl: {
                low: {
                    title: `May sinabi si ${childName}`,
                    body: `May binanggit si ${childName} manungod sa pamidbid niya. Hilingon mo siya.`,
                },
                moderate: {
                    title: `Kaipuhan nin atensyon si ${childName}`,
                    body: `May sintomas na sinabi si ${childName}. Hilingon mo siya.`,
                },
                high: {
                    title: `Importante: Kaipuhan ka ni ${childName}`,
                    body: `May nakakabahala na sintomas si ${childName}. Hilingon mo siya tulos.`,
                },
                emergency: {
                    title: `URGENT: Kaipuhan nin tabang si ${childName}!`,
                    body: `May emergency si ${childName}. Hilingon mo siya NGUNYAN o mag-apod nin tabang.`,
                },
            },
        };

    const notification = notifications[language][escalationResult.level];
    const urgencyMap: Record<EscalationLevel, GuardianNotification['urgency']> = {
        low: 'info',
        moderate: 'warning',
        high: 'urgent',
        emergency: 'emergency',
    };

    return {
        title: notification.title,
        body: notification.body,
        urgency: urgencyMap[escalationResult.level],
        timestamp: new Date(),
    };
}

/**
 * Red flag patterns that always trigger high/emergency escalation
 */
export const RED_FLAGS = [
    // Abuse indicators
    'hurt me',
    'touched me',
    'hit me',
    'scared of',
    'afraid of',
    'dont tell',
    "don't tell",
    'secret',
    'sinasaktan',
    'hinihipo',
    'sinasapak',
    'natatakot ako',
    'huwag sabihin',
    'sekreto',
    // Self-harm
    'hurt myself',
    'want to die',
    'kill myself',
    'dont want to live',
    "don't want to live",
    'saktan sarili',
    'gusto ko mamatay',
    'patayin sarili',
    // Medical emergency
    'not breathing',
    'choking',
    'seizure',
    'unconscious',
    "can't wake up",
    'blue lips',
    'swallowed poison',
    'hindi humihinga',
    'nabilaukan',
    'hindi magising',
    'lason',
];

/**
 * Check if message contains any red flags
 */
export function containsRedFlags(message: string): boolean {
    const normalizedMessage = message.toLowerCase();
    return RED_FLAGS.some((flag) => normalizedMessage.includes(flag));
}

/**
 * Get appropriate child-safe response for escalation
 */
export function getChildSafeEscalationResponse(
    level: EscalationLevel,
    language: Language = 'en'
): string {
    const responses: Record<Language, Record<EscalationLevel, string>> = {
        en: {
            low: "Thank you for telling me! Let's make sure your mommy or daddy knows too, okay?",
            moderate:
                "I hear you, and this is important. Let's get your mommy or daddy right now so they can help you feel better.",
            high: "You did the right thing telling me. We need to get a grown-up to help you right away. Can you get your parent?",
            emergency:
                "This is very important, and you're being so brave. Please get a grown-up RIGHT NOW - mommy, daddy, or any adult. They will help you.",
        },
        fil: {
            low: 'Salamat sa pagsabi! Siguraduhin nating alam din ni Mommy o Daddy, okay?',
            moderate:
                'Naiintindihan kita, at importante ito. Tawagin natin si Mommy o Daddy ngayon para matulungan ka.',
            high: 'Tama ang ginawa mong pagsabi sakin. Kailangan natin ng matanda para tumulong sayo agad. Pwede mo bang tawagin si parent mo?',
            emergency:
                'Napaka-importante nito, at ang tapang mo. Kumuha ka ng matanda NGAYON - si Mommy, Daddy, o kahit sinong matanda. Tutulungan ka nila.',
        },
        bcl: {
            low: 'Salamat sa pagsabi! Siguraduhon ta na aram man ni Nanay o Tatay, okey?',
            moderate:
                'Nasasabutan taka, asin importante ini. Apodon ta si Nanay o Tatay ngunyan para tabangan ka.',
            high: 'Tama an ginibo mong pagsabi sako. Kaipuhan ta nin gurang para tabangan ka tulos. Pwede mo bang apodon an parent mo?',
            emergency:
                'Importante ini, asin maisog ka. Magkua ka nin gurang NGUNYAN - si Nanay, Tatay, o siisay man na gurang. Tatabangan ka ninda.',
        },
    };

    return responses[language][level];
}
