import '../css/app.css';
import { createInertiaApp, router } from '@inertiajs/react';

void createInertiaApp({
    serverHead: true,
    progress: {
        color: '#F53003',
    },
});

if (typeof document !== 'undefined') {
    const awayTitle = 'Your PDFs miss you! 📄';
    let savedTitle = document.title;

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            if (document.title !== awayTitle) {
                savedTitle = document.title;
            }
            document.title = awayTitle;
        } else {
            document.title = savedTitle;
        }
    });
}

if (import.meta.env.DEV && typeof document !== 'undefined') {
    document.addEventListener('laravel:restarted', (event) => {
        event.preventDefault();
        router.reload();
    });
}
