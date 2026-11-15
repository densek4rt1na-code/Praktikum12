import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import type { ComponentType } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings/layout';

const appName = import.meta.env.VITE_APP_NAME || 'SiPustaka';

// Daftar halaman dari resources/js/pages dan dari setiap modul HMVC (Modules/*/resources/js/pages)
const appPages = import.meta.glob<ComponentType>('./pages/**/*.tsx');
const modulePages = import.meta.glob<ComponentType>('../../Modules/*/resources/js/pages/**/*.tsx');

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: (name) => {
        // 1. Mendukung notasi "Module::Page" (mis. "Book::Index")
        if (name.includes('::')) {
            const [moduleName, pageName] = name.split('::');
            return resolvePageComponent(
                `../../Modules/${moduleName}/resources/js/pages/${pageName}.tsx`,
                modulePages,
            );
        }

        // 2. Mendukung notasi "Module/Page" (mis. "Book/Index", "Loan/Index", "UserManagement/Index")
        const [firstSegment, ...rest] = name.split('/');
        if (rest.length > 0) {
            const modulePath = `../../Modules/${firstSegment}/resources/js/pages/${rest.join('/')}.tsx`;
            if (modulePath in modulePages) {
                return resolvePageComponent(modulePath, modulePages);
            }
        }

        // 3. Halaman bawaan React Starter Kit di resources/js/pages/
        return resolvePageComponent(`./pages/${name}.tsx`, appPages);
    },
    layout: (name) => {
        switch (true) {
            case name === 'welcome':
                return null;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('settings/'):
                return [AppLayout, SettingsLayout];
            case name === 'dashboard' ||
                name.startsWith('Book/') ||
                name.startsWith('Loan/') ||
                name.startsWith('UserManagement/') ||
                name.includes('::'):
                return null;
            default:
                return AppLayout;
        }
    },
    strictMode: true,
    withApp(app) {
        return (
            <TooltipProvider delayDuration={0}>
                {app}
                <Toaster />
            </TooltipProvider>
        );
    },
    progress: {
        color: '#4B5563',
    },
});

initializeTheme();
