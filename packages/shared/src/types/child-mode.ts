/**
 * Child-Friendly Mode Types
 * Types for the child health companion feature
 */

// Age groups for adaptive UI and communication
export type AgeGroup = 'toddler' | 'young_child' | 'preteen';

// Available mascot characters
export type MascotType = 'gabby' | 'tala' | 'bantay';

// Supervision context modes
export type SupervisionMode = 'parent_present' | 'healthcare_staff' | 'unsupervised' | 'mixed';

// Safety escalation levels
export type EscalationLevel = 'low' | 'moderate' | 'high' | 'emergency';

// Body regions for symptom mapping
export type BodyRegion = 'head' | 'throat' | 'chest' | 'tummy' | 'arms' | 'legs' | 'skin' | 'back';

/**
 * Child profile created by guardian
 */
export interface ChildProfile {
    id: string;
    preferredName: string;
    ageGroup: AgeGroup;
    guardianUserId: string;
    preferredMascot: MascotType;
    preferredLanguage: string;
    voiceEnabled: boolean;
    createdAt: Date;
    updatedAt: Date;
}

/**
 * Guardian consent record
 */
export interface GuardianConsent {
    id: string;
    childProfileId: string;
    guardianUserId: string;
    consentVersion: string;
    consentDate: Date;
    dataCollectionAgreed: boolean;
    emergencyContactProvided: boolean;
    emergencyContact?: EmergencyContact;
}

/**
 * Emergency contact information
 */
export interface EmergencyContact {
    name: string;
    relationship: string;
    phone: string;
    alternatePhone?: string;
}

/**
 * Supervision context for a session
 */
export interface SupervisionContext {
    mode: SupervisionMode;
    canEscalate: boolean;
    guardianPresent: boolean;
    emergencyContact?: EmergencyContact;
}

/**
 * Child mode settings for the session
 */
export interface ChildModeSettings {
    enabled: boolean;
    activeProfile?: ChildProfile;
    supervision: SupervisionContext;
    guardianConsent?: GuardianConsent;
}

/**
 * Child session for tracking interactions
 */
export interface ChildSession {
    id: string;
    childProfileId: string;
    sessionId: string;
    supervisionMode: SupervisionMode;
    startedAt: Date;
    endedAt?: Date;
    symptomsSummary?: SymptomsSummary;
    escalationTriggered: boolean;
    escalationLevel?: EscalationLevel;
}

/**
 * Collected symptoms during a session
 */
export interface CollectedSymptom {
    id: string;
    symptomId: string;
    bodyRegion: BodyRegion;
    painLevel?: number; // 1-5 scale
    duration?: SymptomDuration;
    additionalNotes?: string;
    timestamp: Date;
}

/**
 * Duration of symptom
 */
export interface SymptomDuration {
    value: number;
    unit: 'minutes' | 'hours' | 'days';
}

/**
 * Summary of symptoms for health report
 */
export interface SymptomsSummary {
    symptoms: CollectedSymptom[];
    maxPainLevel: number;
    bodyRegionsAffected: BodyRegion[];
    primaryConcern?: string;
}

/**
 * Child symptom card for visual picker
 */
export interface ChildSymptomCard {
    id: string;
    symptomId: string;
    displayName: {
        en: string;
        fil: string;
        bcl: string;
    };
    illustration: string; // SVG path or icon name
    bodyRegion: BodyRegion;
    ageAppropriate: AgeGroup[];
    followUpQuestions: ChildFollowUpQuestion[];
}

/**
 * Follow-up question for symptom
 */
export interface ChildFollowUpQuestion {
    id: string;
    question: {
        en: string;
        fil: string;
        bcl: string;
    };
    responseType: 'yes_no' | 'scale' | 'duration' | 'select_multiple';
    options?: QuestionOption[];
}

/**
 * Option for follow-up questions
 */
export interface QuestionOption {
    id: string;
    label: {
        en: string;
        fil: string;
        bcl: string;
    };
    value: string;
    icon?: string;
}

/**
 * Child health report for guardian/healthcare
 */
export interface ChildHealthReport {
    reportId: string;
    childProfileId: string;
    sessionId: string;
    generatedAt: Date;

    // Collected data
    symptoms: CollectedSymptom[];
    painScale: number;
    bodyRegionsAffected: BodyRegion[];
    duration?: SymptomDuration;

    // Triage result
    urgencyLevel: EscalationLevel;
    redFlags: string[];
    recommendedAction: string;

    // Context
    supervisionMode: SupervisionMode;
    language: string;

    // For medical professionals
    rawTranscript?: string;
}

/**
 * Escalation event
 */
export interface EscalationEvent {
    id: string;
    sessionId: string;
    childProfileId: string;
    level: EscalationLevel;
    reason: string;
    triggeredAt: Date;
    notificationSent: boolean;
    guardianAcknowledged: boolean;
    acknowledgedAt?: Date;
}

/**
 * Age-specific UI configuration
 */
export interface AgeAdaptiveConfig {
    ageGroup: AgeGroup;
    fontSize: 'extra-large' | 'large' | 'standard';
    inputMode: 'buttons_only' | 'buttons_text' | 'full';
    mascotVisibility: 'always' | 'responsive' | 'optional';
    animationLevel: 'high' | 'moderate' | 'subtle';
    vocabularyLevel: 'simple' | 'moderate' | 'standard';
}

/**
 * Default configurations per age group
 */
export const AGE_ADAPTIVE_DEFAULTS: Record<AgeGroup, AgeAdaptiveConfig> = {
    toddler: {
        ageGroup: 'toddler',
        fontSize: 'extra-large',
        inputMode: 'buttons_only',
        mascotVisibility: 'always',
        animationLevel: 'high',
        vocabularyLevel: 'simple',
    },
    young_child: {
        ageGroup: 'young_child',
        fontSize: 'large',
        inputMode: 'buttons_text',
        mascotVisibility: 'responsive',
        animationLevel: 'moderate',
        vocabularyLevel: 'moderate',
    },
    preteen: {
        ageGroup: 'preteen',
        fontSize: 'standard',
        inputMode: 'full',
        mascotVisibility: 'optional',
        animationLevel: 'subtle',
        vocabularyLevel: 'standard',
    },
};

/**
 * Mascot state for animations
 */
export type MascotState = 'idle' | 'happy' | 'concerned' | 'thinking' | 'waving' | 'listening' | 'speaking';

/**
 * Mascot configuration
 */
export interface MascotConfig {
    type: MascotType;
    name: {
        en: string;
        fil: string;
        bcl: string;
    };
    description: {
        en: string;
        fil: string;
        bcl: string;
    };
    personality: string;
    targetAge: AgeGroup[];
}

/**
 * Default mascot configurations
 */
export const MASCOT_CONFIGS: Record<MascotType, MascotConfig> = {
    gabby: {
        type: 'gabby',
        name: { en: 'Gabby', fil: 'Gabby', bcl: 'Gabby' },
        description: {
            en: 'A friendly carabao with a nurse cap',
            fil: 'Isang mabait na kalabaw na may nurse cap',
            bcl: 'Sarong maboot na karabaw na may nurse cap',
        },
        personality: 'warm, patient, encouraging',
        targetAge: ['toddler', 'young_child', 'preteen'],
    },
    tala: {
        type: 'tala',
        name: { en: 'Tala', fil: 'Tala', bcl: 'Tala' },
        description: {
            en: 'A magical star fairy',
            fil: 'Isang mahiwagang bituin na diwata',
            bcl: 'Sarong mahiwaga na bitoon na diwata',
        },
        personality: 'gentle, magical, soothing',
        targetAge: ['toddler', 'young_child'],
    },
    bantay: {
        type: 'bantay',
        name: { en: 'Bantay', fil: 'Bantay', bcl: 'Bantay' },
        description: {
            en: 'A wise owl doctor',
            fil: 'Isang matalinong kuwago na doktor',
            bcl: 'Sarong madunong na kuwago na doktor',
        },
        personality: 'knowledgeable, respectful, calm',
        targetAge: ['young_child', 'preteen'],
    },
};
