import { useRef, useState } from "react";
import Image from "next/image";
import { mediaAlt, mediaUrl } from "@/lib/media";
import Icon from "@/components/icons/Icon";
import { scrollToElement } from "@/lib/scrollToSection";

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
  // дублируем массив, чтобы анимация зацикливалась без "скачка"
  const items = [...brands, ...brands];
  const brandsRef = useRef(null);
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
      {/* Mobile: static 3×3 grid */}
      <div className="grid grid-cols-3 items-center justify-items-center gap-x-4 gap-y-4 px-2 md:hidden">
        {brands.slice(0, 9).map((brand, i) => (
          <BrandLogo
            key={`${brand.name}-${i}`}
            brand={brand}
            className="h-auto w-full max-w-[90px] object-contain"
          />
        ))}

        {hasMoreBrands && (
          <div
            id="more-brands"
            aria-hidden={!expanded}
            className={`col-span-3 grid transition-[grid-template-rows] duration-500 ease-in-out ${
              expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
            }`}
          >
            <div className="min-h-0 overflow-hidden">
              <div className="grid grid-cols-3 items-center justify-items-center gap-x-4 gap-y-4">
                {brands.slice(9).map((brand, i) => (
                  <BrandLogo
                    key={`${brand.name}-${i + 9}`}
                    brand={brand}
                    className="h-auto w-full max-w-[90px] object-contain"
                  />
                ))}
              </div>
            </div>
          </div>
        )}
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

      {/* Tablet+: marquee */}
      <div className="hidden overflow-hidden md:block">
        <div className="flex w-max gap-7 animate-marquee">
          {items.map((brand, i) => (
            <BrandLogo
              key={`${brand.name}-${i}`}
              brand={brand}
              className="h-auto"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
