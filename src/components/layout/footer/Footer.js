"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Container } from "@/components/Container";
import LegalLink from "@/components/ui/LegalLink";
import { useSiteData } from "@/components/SiteDataProvider";
import Icon from "@/components/icons/Icon";
import BranchSocialLinks from "@/components/branches/BranchSocialLinks";
import { scrollToTop } from "@/lib/scrollToSection";
import { mediaAlt, mediaUrl } from "@/lib/media";

function FooterLogo({ logo, logoDark }) {
  if (!logo) return null;

  return (
    <div className="flex justify-center">
      <Image
        src={mediaUrl(logo)}
        alt={mediaAlt(logo, "Авторитет")}
        width={420}
        height={160}
        loading="eager"
        className="h-auto w-[172px] dark:hidden md:w-[250px]"
      />
      {logoDark && (
        <Image
          src={mediaUrl(logoDark)}
          alt={mediaAlt(logoDark, "Авторитет")}
          width={420}
          height={160}
          loading="eager"
          className="hidden h-auto w-[172px] dark:block md:w-[250px]"
        />
      )}
    </div>
  );
}

function CityAndHours({ branch }) {
  return (
    <div className="flex w-full md:items-end justify-between">
      <div className="flex md:items-center flex-col gap-4 md:flex-row text-sm text-foreground md:text-base">
        <span className="inline-flex items-center gap-2">
          <Icon name="map" className="size-5 text-primary-light" />
          <span>г. Краснодар</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <Icon name="clock" className="size-5 text-primary-light" />
          <span>{branch?.workHours || "Ежедневно с 9:00 до 20:00"}</span>
        </span>
      </div>
      <button
        type="button"
        aria-label="Наверх"
        onClick={() => scrollToTop()}
        className="ml-4 flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full dark:bg-primary dark:hover:bg-primary-light bg-black/50 hover:bg-black transition-all text-foreground-fixed md:ml-0 md:size-12"
      >
        <Icon name="arrow-down" className="size-6 rotate-180" />
      </button>
    </div>
  );
}

function BranchAddressRow({ branch }) {
  //   console.log(branch);
  return (
    <div className="flex flex-col md:flex-row min-w-0 items-start border border-foreground/20 rounded-[10px] px-4 py-3 md:grid md:grid-cols-[minmax(0,1fr)_150px_132px] md:items-center md:gap-4 md:border-0 md:px-0 md:py-2 lg:flex lg:border-0 lg:px-0 lg:py-0">
      <div className="">
        <p className="whitespace-pre-line font-medium leading-5 md:text-sm md:leading-5 lg:text-sm">
          {branch.formLabel || branch.address || branch.name}
        </p>
      </div>

      <a
        href={`tel:${String(branch.phone || "").replace(/\D/g, "")}`}
        className="mt-3 inline-flex items-center gap-2 text-sm transition hover:opacity-60 md:mt-0"
      >
        <Icon name="phone-filled" className="size-5 shrink-0" />
        <span>{branch.phone}</span>
      </a>

      <div className="mt-3 flex justify-end md:mt-0 md:justify-end">
        <BranchSocialLinks branch={branch} compact monochromeMax />
      </div>
    </div>
  );
}

export default function Footer({ data }) {
  const { site, branches } = useSiteData();
  const footer = data ?? site.footer;
  const { logo, logoDark, copyright, legal, socials } = footer;
  const pathname = usePathname();
  const isNews = pathname === "/news" || pathname.startsWith("/news/");

  return (
    <footer
      className={`relative z-10 pb-15 md:pb-20 ${isNews ? "bg-background" : "bg-background-secondary"}`}
    >
      <Container className="py-5 md:py-7 lg:py-5">
        <div className="lg:hidden">
          <FooterLogo logo={logo} logoDark={logoDark} />
        </div>

        <div className="mt-5 md:mt-2 pb-3 lg:hidden border-b border-foreground/20 dark:border-foreground/20">
          <CityAndHours branch={branches[0]} />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-2.5 md:mt-5 md:grid-cols-1 md:gap-0 lg:hidden">
          {branches.map((branch) => (
            <BranchAddressRow key={branch.id ?? branch.slug} branch={branch} />
          ))}
        </div>

        <div className="hidden lg:mb-4 lg:pb-3 border-b border-foreground/20 dark:border-foreground/20 lg:block">
          <CityAndHours branch={branches[0]} />
        </div>

        <div className="hidden lg:grid lg:grid-cols-3">
          {branches.map((branch, index) => (
            <div
              key={branch.id ?? branch.slug}
              className={
                index === 0
                  ? "justify-self-start"
                  : index === branches.length - 1
                    ? "justify-self-end"
                    : "justify-self-center"
              }
            >
              <BranchAddressRow branch={branch} />
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-col items-center gap-5 text-center text-sm text-foreground md:text-base lg:mt-4 md:flex-row md:flex-wrap lg:items-center lg:justify-between lg:text-left">
          <div className="hidden lg:block">
            {logo && (
              <Image
                src={mediaUrl(logo)}
                alt={mediaAlt(logo, "Авторитет")}
                width={420}
                height={160}
                className="h-auto w-[150px] dark:hidden"
              />
            )}
            {logoDark && (
              <Image
                src={mediaUrl(logoDark)}
                alt={mediaAlt(logoDark, "Авторитет")}
                width={420}
                height={160}
                className="hidden h-auto w-[150px] dark:block"
              />
            )}
          </div>

          <div className="flex flex-col items-center gap-4 md:flex-row md:gap-8 lg:gap-12 lg:ml-auto">
            {legal?.map((item, i) => (
              <LegalLink
                key={`${item.slug ?? item.label}-${i}`}
                slug={item.slug}
                className="underline underline-offset-2 transition hover:text-foreground"
              >
                {item.label}
              </LegalLink>
            ))}
          </div>

          <div className="flex flex-col items-center gap-4 md:gap-3 md:ml-auto">
            {socials?.map((social, i) => (
              <Link
                key={`${social.name}-${i}`}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className="transition hover:opacity-80"
                aria-label={social.alt || social.name}
              >
                {mediaUrl(social.logo) && (
                  <Image
                    src={mediaUrl(social.logo)}
                    alt={mediaAlt(social.logo, social.alt || social.name)}
                    width={24}
                    height={24}
                    className="size-6 dark:hidden"
                  />
                )}
                {mediaUrl(social.logoDark) && (
                  <Image
                    src={mediaUrl(social.logoDark)}
                    alt={mediaAlt(social.logoDark, social.alt || social.name)}
                    width={24}
                    height={24}
                    className="hidden size-6 dark:block"
                  />
                )}
              </Link>
            ))}
          </div>
          <p className="w-full lg:w-auto text-foreground-light">
            {copyright} {new Date().getFullYear()}
          </p>
        </div>
      </Container>
    </footer>
  );
}
