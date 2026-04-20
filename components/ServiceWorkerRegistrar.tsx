'use client';

import { useEffect } from 'react';

export default function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then((registration) => {
          console.log('[PWA] Service Worker registrado:', registration.scope);

          // Check for updates
          registration.addEventListener('updatefound', () => {
            const newWorker = registration.installing;
            if (newWorker) {
              newWorker.addEventListener('statechange', () => {
                if (newWorker.state === 'activated') {
                  console.log('[PWA] Nova versão disponível');
                }
              });
            }
          });
        })
        .catch((error) => {
          console.warn('[PWA] Falha ao registrar Service Worker:', error);
        });

      // Listen for online/offline events
      const handleOnline = () => {
        console.log('[PWA] Conexão restabelecida');
        // Trigger background sync if available
        if (navigator.serviceWorker.controller) {
          navigator.serviceWorker.ready.then((registration) => {
            if ('sync' in registration) {
              (registration as unknown as { sync: { register: (tag: string) => Promise<void> } })
                .sync.register('sync-assessment')
                .catch(console.warn);
            }
          });
        }
      };

      window.addEventListener('online', handleOnline);

      return () => {
        window.removeEventListener('online', handleOnline);
      };
    }
  }, []);

  return null;
}
