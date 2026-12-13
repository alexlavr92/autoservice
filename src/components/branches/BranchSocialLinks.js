'use client';

import Image from 'next/image';
import { mediaUrl } from '@/lib/media';

function BranchSocialIcon({ link, monochromeMax }) {
    if (link.name === 'Max') {
        return (
            <Image
                src={mediaUrl(link.logo) || '/mock/max-logo.png'}
                alt=""
                width={20}
                height={20}
                className={`size-5 object-contain ${monochromeMax ? 'brightness-0 dark:invert' : ''}`}
            />
        );
    }

    if (mediaUrl(link.logo)) {
        return (
            <Image
                src={mediaUrl(link.logo)}
                alt=""
                width={20}
                height={20}
                className="size-5 object-contain"
            />
        );
    }

    if (link.name === 'Telegram') {
        return (
            <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden>
                <path d="M21.8 3.3 18.5 20c-.25 1.2-.95 1.5-1.95.95l-5.4-3.98-2.6 2.5c-.29.29-.53.53-1.08.53l.39-5.5L17.9 6.6c.4-.35-.09-.55-.62-.2L6.03 13.8l-5.28-1.65c-1.15-.36-1.17-1.15.24-1.7L20.7 2.7c.95-.35 1.78.23 1.1.6Z" />
            </svg>
        );
    }

    return (
        <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden>
            <path d="M12.04 2a9.84 9.84 0 0 0-8.47 14.86L2.2 22l5.28-1.39A9.87 9.87 0 1 0 12.04 2Zm0 17.92c-1.5 0-2.97-.4-4.25-1.17l-.3-.18-3.13.82.84-3.05-.2-.32a8.04 8.04 0 1 1 7.04 3.9Zm4.42-6.02c-.24-.12-1.44-.71-1.66-.79-.22-.08-.39-.12-.55.12-.16.24-.63.79-.77.95-.14.16-.29.18-.53.06-.24-.12-1.01-.37-1.92-1.18-.71-.63-1.19-1.41-1.33-1.65-.14-.24-.02-.37.1-.49.11-.1.24-.29.36-.43.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.43-.06-.12-.55-1.32-.75-1.81-.2-.47-.4-.4-.55-.4h-.47c-.16 0-.43.06-.65.3-.22.24-.85.83-.85 2.02s.87 2.34.99 2.5c.12.16 1.7 2.59 4.12 3.63.58.25 1.03.4 1.38.51.58.18 1.11.15 1.53.09.47-.07 1.44-.59 1.64-1.16.2-.57.2-1.06.14-1.16-.06-.1-.22-.16-.47-.28Z" />
        </svg>
    );
}

export default function BranchSocialLinks({
    branch,
    onClick,
    compact = false,
    circles = false,
    monochromeMax = false,
}) {
    const links = [
        {
            name: 'Max',
            url: branch.messenger?.url,
            logo: branch.messenger?.logo,
        },
        {
            name: 'Telegram',
            url: branch.socials?.telegram,
        },
        {
            name: 'WhatsApp',
            url: branch.socials?.whatsapp,
        },
    ].filter((link) => Boolean(link.url));

    if (!links.length) return null;

    return (
        <div className={`flex items-center ${circles ? 'gap-3' : 'gap-4'}`}>
            {links.map((link) => (
                <a
                    key={link.name}
                    href={link.url}
                    aria-label={`${link.name} — ${branch.shortName || branch.title || branch.name}`}
                    className={`flex items-center justify-center transition hover:opacity-60 ${
                        circles
                            ? 'size-8 rounded-full bg-primary text-foreground-fixed'
                            : compact
                                ? 'size-5'
                                : 'size-6'
                    }`}
                    onClick={onClick}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <BranchSocialIcon link={link} monochromeMax={monochromeMax} />
                </a>
            ))}
        </div>
    );
}
