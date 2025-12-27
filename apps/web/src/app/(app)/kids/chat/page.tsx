'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useChildMode } from '@/contexts/ChildModeContext';
import { KidsChat } from '@/components/kids';

export default function KidsChatPage() {
    const router = useRouter();
    const { isChildMode, disableChildMode } = useChildMode();

    // Redirect to setup if not in child mode
    useEffect(() => {
        if (!isChildMode) {
            router.push('/kids/setup');
        }
    }, [isChildMode, router]);

    const handleExitKidsMode = () => {
        disableChildMode();
        router.push('/chat');
    };

    if (!isChildMode) {
        return (
            <div className="min-h-screen bg-kids-background flex items-center justify-center">
                <div className="animate-spin w-8 h-8 border-4 border-kids-primary border-t-transparent rounded-full" />
            </div>
        );
    }

    return <KidsChat onExitKidsMode={handleExitKidsMode} />;
}
