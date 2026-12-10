import {mediaAlt, mediaUrl} from '@/lib/media';

const OG_IMAGE = '/mock/contactForm/contact-form-bg.webp';

export function createSocialMetadata({seoTitle, seoDescription, siteName, image, url = '/'}) {
    const imageUrl = mediaUrl(image) || OG_IMAGE;
    const imageAlt = mediaAlt(image, 'Специалисты автосервиса за работой');

    return {
        openGraph: {
            title: seoTitle,
            description: seoDescription,
            url,
            siteName,
            locale: 'ru_RU',
            type: 'website',
            images: [
                {
                    url: imageUrl,
                    alt: imageAlt,
                },
            ],
        },
        twitter: {
            card: 'summary_large_image',
            title: seoTitle,
            description: seoDescription,
            images: [imageUrl],
        },
    };
}
