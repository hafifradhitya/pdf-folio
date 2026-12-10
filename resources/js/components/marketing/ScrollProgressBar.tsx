import { useEffect, useState } from 'react';

export function ScrollProgressBar() {
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        const updateProgress = () => {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            if (docHeight <= 0) {
                setProgress(0);
                return;
            }
            setProgress(Math.min(1, Math.max(0, scrollTop / docHeight)));
        };

        updateProgress();
        window.addEventListener('scroll', updateProgress, { passive: true });
        window.addEventListener('resize', updateProgress, { passive: true });
        return () => {
            window.removeEventListener('scroll', updateProgress);
            window.removeEventListener('resize', updateProgress);
        };
    }, []);

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none fixed top-0 bottom-0 left-0 z-[100] w-[3px] origin-top bg-gradient-to-b from-[#E11D48] via-[#F97316] to-[#F59E0B] transition-transform duration-75 ease-out"
            style={{ transform: `scaleY(${progress})` }}
        />
    );
}
