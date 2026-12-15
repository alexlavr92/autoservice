"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Container } from "@/components/Container";
import Icon from "@/components/icons/Icon";
import BranchSocialLinks from "@/components/branches/BranchSocialLinks";
import { useSiteData } from "@/components/SiteDataProvider";
import { getHashId, getLenis, scrollToSection } from "@/lib/scrollToSection";
import { mediaAlt, mediaUrl } from "@/lib/media";

const subscribeToHydration = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

function MenuToggleIcon({ open }) {
  return (
    <span
      className={`relative block size-5 ${open ? "text-primary" : ""}`}
      aria-hidden
    >
      <span
        className={`absolute left-0 top-1 block h-px w-5 origin-center bg-current transition-transform duration-300 ${open ? "translate-y-1.5 rotate-45" : ""}`}
      />
      <span
        className={`absolute left-0 top-2.5 block h-px w-5 bg-current transition-opacity duration-300 ${open ? "opacity-0" : ""}`}
      />
      <span
        className={`absolute left-0 top-4 block h-px w-5 origin-center bg-current transition-transform duration-300 ${open ? "-translate-y-1.5 -rotate-45" : ""}`}
      />
    </span>
  );
}

function BranchAddress({ branch, className = "" }) {
  const address = String(branch.address || "")
    .replace(/^г\.\s*Краснодар,\s*/i, "")
    .trim();

  return <span className={`whitespace-pre-line ${className}`}>{address}</span>;
}

function BranchInfoRow({ workHours, compact = false }) {
  return (
    <div
      className={`flex items-center justify-start text-white/80 ${
        compact ? "gap-3 text-[10px]" : "gap-6 text-sm"
      }`}
    >
      <span
        className={`inline-flex items-center whitespace-nowrap ${
          compact ? "gap-1" : "gap-2"
        }`}
      >
        <Icon
          name="map"
          className={`${compact ? "size-3" : "size-[20]"} text-primary`}
          aria-hidden
        />
        г. Краснодар
      </span>
      <span
        className={`inline-flex items-center whitespace-nowrap ${
          compact ? "gap-1" : "gap-2"
        }`}
      >
        <Icon
          name="clock"
          className={`${compact ? "size-3" : "size-[20]"} text-primary`}
          aria-hidden
        />
        {workHours}
      </span>
    </div>
  );
}

function BranchCard({ branch, onClick, className = "" }) {
  return (
    <div
      className={`flex min-w-0 items-center gap-4 whitespace-nowrap text-sm font-medium ${className}`}
    >
      <span className="min-w-0">
        <BranchAddress branch={branch} className="whitespace-nowrap" />
      </span>
      <div className="flex shrink-0 items-center gap-4">
        <a
          href={`tel:${String(branch.phone || "").replace(/\D/g, "")}`}
          className="inline-flex items-center gap-1.5 whitespace-nowrap transition hover:opacity-65"
          onClick={onClick}
        >
          <Icon name="phone-filled" className="size-3.5" aria-hidden />
          {branch.phone}
        </a>
        <BranchSocialLinks branch={branch} onClick={onClick} compact />
      </div>
    </div>
  );
}

export default function MainNav({ data }) {
  const { branches } = useSiteData();
  const pathname = usePathname();
  const [branchesOpen, setBranchesOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const isClient = useSyncExternalStore(
    subscribeToHydration,
    getClientSnapshot,
    getServerSnapshot,
  );
  const branchesRef = useRef(null);
  const menuRef = useRef(null);
  const menuPanelRef = useRef(null);
  const pendingScrollRef = useRef(null);

  useEffect(
    () => () => {
      if (pendingScrollRef.current !== null) {
        window.clearTimeout(pendingScrollRef.current);
      }
    },
    [],
  );

  useEffect(() => {
    if (!branchesOpen) return;

    const onPointerDown = (event) => {
      if (!branchesRef.current?.contains(event.target)) setBranchesOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") setBranchesOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [branchesOpen]);

  useEffect(() => {
    if (!menuOpen) return;

    const onPointerDown = (event) => {
      if (
        !menuRef.current?.contains(event.target) &&
        !menuPanelRef.current?.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    getLenis()?.stop();

    return () => {
      document.body.style.overflow = previousOverflow;
      getLenis()?.start();
    };
  }, [menuOpen]);

  const closeMenus = () => {
    setMenuOpen(false);
    setBranchesOpen(false);
  };

  const handleNavClick = (event, href) => {
    const id = getHashId(href);
    if (!id) {
      closeMenus();
      return;
    }

    if (pathname === "/") {
      event.preventDefault();
      const waitForAddressPanel = branchesOpen;
      window.history.pushState(null, "", `/#${id}`);
      closeMenus();

      if (waitForAddressPanel) {
        if (pendingScrollRef.current !== null) {
          window.clearTimeout(pendingScrollRef.current);
        }
        pendingScrollRef.current = window.setTimeout(() => {
          pendingScrollRef.current = null;
          scrollToSection(id);
        }, 550);
      } else if (menuOpen) {
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => scrollToSection(id));
        });
      } else {
        scrollToSection(id);
      }
      return;
    }
    closeMenus();
  };

  const renderMenuLinks = (className = "") => (
    <ul className={className}>
      {data.menu.map((item, index) => (
        <li key={`${item.link}-${index}`}>
          <Link
            href={item.link}
            className="transition-colors hover:text-white/65"
            onClick={(event) => handleNavClick(event, item.link)}
          >
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );

  const renderSocials = (className = "") => (
    <div className={className}>
      {data.socials.map((social, index) => {
        const logo = social.logoDark || social.logo;
        if (!mediaUrl(logo)) return null;
        return (
          <a
            key={`${social.name}-${index}`}
            href={social.url}
            aria-label={social.alt || social.name}
            className="flex size-6 items-center justify-center transition hover:opacity-60"
          >
            <Image
              src={mediaUrl(logo)}
              alt=""
              width={24}
              height={24}
              className="size-6 object-contain"
            />
          </a>
        );
      })}
    </div>
  );

  const addressButton = (mobile = false) => (
    <button
      type="button"
      onClick={() => setBranchesOpen((open) => !open)}
      aria-expanded={branchesOpen}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-white/55 transition hover:bg-white/10 ${
        mobile ? "size-9 border-0" : "px-5 py-2 text-sm"
      }`}
    >
      {!mobile && <span>Наши адреса</span>}
      <MenuToggleIcon open={branchesOpen} />
    </button>
  );

  return (
    <div ref={branchesRef} className="relative text-foreground-fixed">
      <nav aria-label="Основная навигация">
        <Container className="py-4 md:py-3 lg:py-2">
          <div className="flex items-center justify-between lg:grid lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-7">
            <Link href="/" className="shrink-0">
              <Image
                src={mediaUrl(data.logo)}
                alt={mediaAlt(data.logo)}
                width={343}
                height={122}
                loading="eager"
                className="h-auto w-24 md:w-36 lg:w-60"
              />
            </Link>

            <div className="hidden items-center justify-center lg:flex">
              {renderMenuLinks(
                "flex items-center gap-5 whitespace-nowrap text-[13px] xl:gap-7 xl:text-base",
              )}
            </div>

            <div className="flex items-center gap-4 md:gap-6 lg:gap-5">
              {renderSocials("flex items-center gap-3")}

              <div className="relative hidden md:block">{addressButton()}</div>

              <div className="relative md:hidden" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((open) => !open)}
                  aria-expanded={menuOpen}
                  aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
                  className="flex size-9 cursor-pointer items-center justify-center"
                >
                  <MenuToggleIcon open={menuOpen} />
                </button>
                {isClient &&
                  typeof document !== "undefined" &&
                  createPortal(
                    <div
                      ref={menuPanelRef}
                      data-lenis-prevent
                      aria-hidden={!menuOpen}
                      inert={!menuOpen}
                      style={{
                        transform: menuOpen
                          ? "translateY(0)"
                          : "translateY(-100%)",
                      }}
                      className={`fixed inset-x-0 bottom-0 top-[var(--header-offset,4rem)] z-[99] overflow-y-auto overscroll-contain bg-black p-4 text-sm text-foreground-fixed transition-[transform,opacity] duration-300 ease-in-out md:hidden ${
                        menuOpen
                          ? "opacity-100"
                          : "pointer-events-none opacity-0"
                      }`}
                    >
                      {renderMenuLinks("flex flex-col gap-3")}
                      <section className="mt-4 border-t border-white/15 pt-3">
                        <BranchInfoRow
                          compact
                          workHours={
                            branches[0]?.workHours ||
                            "Ежедневно с 9:00 до 20:00"
                          }
                        />
                        <h2 className="my-2 text-xs uppercase tracking-wide text-white/45">
                          Наши адреса
                        </h2>
                        <div className="flex flex-col gap-3">
                          {branches.map((branch) => (
                            <article
                              key={branch.id}
                              className="rounded-xl border border-white/15 p-3"
                            >
                              <a
                                href={`tel:${String(branch.phone || "").replace(/\D/g, "")}`}
                                className="block"
                                onClick={closeMenus}
                              >
                                <span className="block leading-5">
                                  <BranchAddress branch={branch} />
                                </span>
                                <span className="mt-1 inline-flex items-center gap-2">
                                  <Icon
                                    name="phone-filled"
                                    className="size-4"
                                    aria-hidden
                                  />
                                  {branch.phone}
                                </span>
                              </a>
                              <div className="mt-1">
                                <BranchSocialLinks
                                  branch={branch}
                                  onClick={closeMenus}
                                />
                              </div>
                            </article>
                          ))}
                        </div>
                      </section>
                    </div>,
                    document.body,
                  )}
              </div>
            </div>
          </div>

          <div className="mt-3 hidden items-center justify-between md:flex lg:hidden">
            {renderMenuLinks(
              "flex flex-wrap items-center gap-x-6 gap-y-2 text-sm",
            )}
          </div>
        </Container>
      </nav>

      <div
        aria-hidden={!branchesOpen}
        inert={!branchesOpen}
        className={`hidden overflow-hidden transition-[max-height,opacity,visibility] duration-500 ease-in-out md:block ${
          branchesOpen
            ? "visible max-h-[420px] opacity-100"
            : "invisible max-h-0 opacity-0"
        }`}
      >
        <Container className="pb-[15] pt-4 lg:pb-[15] lg:pt-0 py-0">
          <BranchInfoRow
            workHours={branches[0]?.workHours || "Ежедневно с 9:00 до 20:00"}
          />
        </Container>
        <div className="w-full border-t border-white/15" aria-hidden />
        <Container className="py-5 lg:pt-2 lg:pb-4">
          <div className="hidden pt-2 lg:grid lg:grid-cols-3">
            {branches.map((branch, index) => (
              <BranchCard
                key={branch.id}
                branch={branch}
                onClick={closeMenus}
                className={
                  index === 0
                    ? "justify-self-start"
                    : index === branches.length - 1
                      ? "justify-self-end"
                      : "justify-self-center"
                }
              />
            ))}
          </div>
          <div className="lg:hidden">
            {branches.map((branch) => (
              <div
                key={branch.id}
                className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto] items-center gap-4 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap text-sm leading-5">
                  <BranchAddress
                    branch={branch}
                    className="whitespace-nowrap"
                  />
                </div>
                <a
                  href={`tel:${String(branch.phone || "").replace(/\D/g, "")}`}
                  className="inline-flex items-center gap-2 whitespace-nowrap text-sm"
                  onClick={closeMenus}
                >
                  <Icon
                    name="phone-filled"
                    className="size-4 shrink-0"
                    aria-hidden
                  />
                  {branch.phone}
                </a>
                <BranchSocialLinks
                  branch={branch}
                  onClick={closeMenus}
                  compact
                />
              </div>
            ))}
          </div>
        </Container>
      </div>
    </div>
  );
}
