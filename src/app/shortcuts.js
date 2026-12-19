(() => {
    const host = location.hostname;
    if (host !== 'mistral.ai' && !host.endsWith('.mistral.ai')) {
        return;
    }

    window.addEventListener('keydown', (event) => {
        const isDevTools = event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'i';

        if (event.key === 'F5') {
            event.preventDefault();
            location.reload();
        } else if (isDevTools) {
            event.preventDefault();
        }
    }, true);
})();
