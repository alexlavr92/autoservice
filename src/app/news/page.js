import {loadSiteData} from '@/lib/wp/load';
import OffersSwiper from '@/components/sections/News/OffersSwiper';
import NewsSection from '@/components/sections/News/NewsSection';
import {createSocialMetadata} from '@/lib/socialMetadata';

export async function generateMetadata() {
    const {newsPage, site} = await loadSiteData();
    const seoTitle = newsPage.seoTitle;
    const seoDescription = newsPage.seoDescription;

    return {
        title: seoTitle,
        description: seoDescription,
        ...createSocialMetadata({
            seoTitle,
            seoDescription,
            siteName: seoTitle,
            image: site.seo.ogImage,
            url: '/news',
        }),
    };
}

export default async function NewsPage() {
    const {offers, news} = await loadSiteData();
    return (
        <main>
            <OffersSwiper offers={offers} />
            <NewsSection items={news} />
        </main>
    );
}
