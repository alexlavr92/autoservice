'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useSiteData } from '@/components/SiteDataProvider';
import MainNav from './MainNav';

export default function Header() {
    const {site} = useSiteData();
    const mockHeader = site.header;
    const pathname = usePathname();
    const isHome = pathname === '/';
    const [isScrolled, setIsScrolled] = useState(false);
    const headerRef = useRef(null);

    useEffect(() => {
        if (!isHome) return; // на внутренних страницах хедер всегда в "компактном" состоянии

        const onScroll = () => setIsScrolled(window.scrollY > 80);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, [isHome]);

    useEffect(() => {
        const header = headerRef.current;
        if (!header) return;

        const setOffset = () => {
            document.documentElement.style.setProperty(
                '--header-offset',
                `${header.getBoundingClientRect().height}px`,
            );
        };

        const observer = new ResizeObserver(setOffset);
        observer.observe(header);
        setOffset();

        return () => {
            observer.disconnect();
            document.documentElement.style.removeProperty('--header-offset');
        };
    }, []);

    // на главной — схлопывается после скролла, на внутренних — сразу схлопнут
    const collapsed = isHome ? isScrolled : true;

    return (
        <header ref={headerRef} className={`fixed top-0 left-0 w-full z-100 transition-colors duration-300 backdrop-blur-sm text-foreground-fixed ${
            collapsed || !isHome ? 'bg-black' : 'bg-black/40'
        }`}>
            <MainNav data={mockHeader} />
        </header>
    );
}