import { useRef, useState } from "react";
import Image from "next/image";
import { mediaAlt, mediaUrl } from "@/lib/media";
import Icon from "@/components/icons/Icon";
import { scrollToElement } from "@/lib/scrollToSection";
import { useMediaQuery } from "@/hooks/useMediaQuery";

function BrandLogo({ brand, className }) {
  const logo = mediaUrl(brand.logo);
  const logoDark = mediaUrl(brand.logoDark);
  return (
    <>
      {logo && (
        <Image
          src={logo}
          alt={brand.name}
          width={185}
          height={85}
          className={`hidden not-even:${className} dark:block`}
        />
      )}
      {logoDark && (
        <Image
          src={logoDark}
          alt=""
          width={185}
          height={85}
          className={`${className} dark:hidden`}
        />
      )}
    </>
  );
}

export default function BrandsMarquee({ brands }) {
  const brandsRef = useRef(null);
  const isMobile = useMediaQuery("(max-width: 767px)");
  const [expanded, setExpanded] = useState(false);
  const [hasCollapsed, setHasCollapsed] = useState(false);
  const hasMoreBrands = brands.length > 9;

  const toggleExpanded = () => {
    if (expanded) {
      setExpanded(false);
      setHasCollapsed(true);
      scrollToElement(brandsRef.current);
      return;
    }

    setExpanded(true);
  };

  return (
    <div ref={brandsRef}>
      <div className="md:overflow-hidden">
        <div className="marquee-track grid grid-cols-3 items-center justify-items-center gap-x-4 gap-y-4 px-2 md:flex md:w-max md:gap-7 md:px-0">
          {brands.slice(0, 9).map((brand, i) => (
            <BrandLogo
              key={`${brand.name}-${i}`}
              brand={brand}
              className="h-auto w-full max-w-[90px] object-contain md:w-auto md:max-w-none"
            />
          ))}

          {hasMoreBrands && (
            <div
              id="more-brands"
              aria-hidden={isMobile && !expanded}
              className={`col-span-3 grid transition-[grid-template-rows] duration-500 w-full ease-in-out md:contents ${
                expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="min-h-0 overflow-hidden md:contents">
                <div className="grid grid-cols-3 items-center justify-items-center gap-x-4 gap-y-4 md:contents">
                  {brands.slice(9).map((brand, i) => (
                    <BrandLogo
                      key={`${brand.name}-${i + 9}`}
                      brand={brand}
                      className="h-auto w-full max-w-[90px] object-contain md:w-auto md:max-w-none"
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          <div aria-hidden="true" className="hidden md:contents">
            {brands.map((brand, i) => (
              <BrandLogo
                key={`loop-${brand.name}-${i}`}
                brand={brand}
                className="h-auto w-full max-w-[90px] object-contain md:w-auto md:max-w-none"
              />
            ))}
          </div>
        </div>
      </div>

      {hasMoreBrands && (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls="more-brands"
          onClick={toggleExpanded}
          className="mx-auto mt-3 flex items-center gap-2 text-xs font-bold text-foreground-light dark:text-white md:hidden"
        >
          {expanded ? "Скрыть" : hasCollapsed ? "Показать ещё" : "Показать все"}
          <Icon
            name="arrow-down"
            aria-hidden="true"
            className={`size-5 transition-transform duration-300 ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </button>
      )}
    </div>
  );
}
