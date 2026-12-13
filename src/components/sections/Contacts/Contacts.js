import { Container } from "@/components/Container";
import Icon from "@/components/icons/Icon";
import BlurredCircle from "@/components/ui/blurredCircle";
import BranchCard from "@/components/sections/Contacts/BranchCard";
import MapConnectors from "@/components/sections/Contacts/MapConnectors";
import Image from "next/image";
import ScrollReveal from "@/components/ui/ScrollReveal";
import { mediaAlt, mediaUrl } from "@/lib/media";

export default function Contacts({ data, embedded = false }) {
  const {
    email,
    mapImage,
    mapImageDark,
    mapImageModal,
    mapAlt,
    branches = [],
  } = data;
  const hasThreeBranchMap = ["maya", "dorozhnaya", "borodinskaya"].every(
    (slug) => branches.some((branch) => branch.slug === slug),
  );
  const positionedBranches = hasThreeBranchMap
    ? [
        {
          branch: branches.find((branch) => branch.slug === "dorozhnaya"),
          side: "left",
        },
        {
          branch: branches.find((branch) => branch.slug === "maya"),
          side: "right",
        },
        {
          branch: branches.find((branch) => branch.slug === "borodinskaya"),
          side: "bottom",
        },
      ]
    : branches.map((branch, index) => ({
        branch,
        side:
          branches.length === 1
            ? "left"
            : index === 0
              ? "left"
              : index === 1
                ? "right"
                : `bottom`,
      }));
  const lightMap = embedded && mapImageModal ? mapImageModal : mapImage;
  const sectionSpacing = embedded
    ? hasThreeBranchMap
      ? "py-20 md:py-16 lg:pb-[300px] dark:lg:pb-[200px] lg:pt-20 px-0"
      : "py-20 md:py-16 lg:pb-[50] lg:pt-20 px-0"
    : hasThreeBranchMap
      ? "py-10 md:py-20 lg:pt-[150] lg:pb-[300px] dark:lg:pb-[200px]"
      : "py-10 md:py-20 lg:py-[150]";

  return (
    <section className={`relative overflow-hidden ${sectionSpacing}`}>
      <Container
        className={`relative ${embedded ? "!px-2.5 md:!px-[30] lg:!px-10 z-0" : ""} lg:pt-45`}
      >
        <ScrollReveal
          animate={!embedded}
          className="relative z-20 mb-10 flex justify-center md:mb-[50] lg:absolute lg:left-1/2 lg:top-0 lg:mb-0 lg:-translate-x-1/2"
        >
          {branches[0]?.workHours ? (
            <div className="inline-flex items-center gap-2.5 rounded-full bg-background px-5 py-2.5 text-sm font-bold text-foreground shadow-[0_0_20px_0_var(--color-btn-shadow)]">
              <Icon name="clock" className="size-5 shrink-0 text-foreground" />
              <span>{branches[0].workHours}</span>
            </div>
          ) : null}
        </ScrollReveal>

        <ScrollReveal
          stagger
          animate={!embedded}
          className={`relative grid w-full grid-cols-1 items-center max-w-2xl mx-auto lg:mx-0 lg:max-w-none lg:justify-items-center gap-[50] md:gap-[50] lg:gap-0 lg:block lg:min-h-145`}
        >
          {positionedBranches.map(({ branch, side }, index) => {
            const isLastOddBranch =
              !hasThreeBranchMap &&
              branches.length > 2 &&
              branches.length % 2 === 1 &&
              index === branches.length - 1;
            const position = hasThreeBranchMap
              ? side === "left"
                ? "lg:absolute lg:left-[8%] lg:top-0 lg:w-[276px]"
                : side === "right"
                  ? "lg:absolute lg:right-[8%] lg:top-0 lg:w-[276px]"
                  : "lg:absolute lg:left-1/2 lg:top-[500px] lg:w-[276px] lg:-translate-x-1/2"
              : side === "left"
                ? "lg:absolute lg:left-[8%] lg:top-0 lg:w-[276px]"
                : side === "right"
                  ? "lg:absolute lg:right-[8%] lg:top-0 lg:w-[276px]"
                  : "lg:absolute lg:left-1/2 lg:top-[500px] lg:w-[276px] lg:-translate-x-1/2";

            return (
              <div
                key={branch.id ?? branch.slug}
                data-branch-card={side}
                className={`flex-1 lg:flex-none ${position} ${isLastOddBranch ? "md:col-span-2 md:w-1/2 lg:col-span-1 lg:w-auto" : ""}`}
              >
                <BranchCard
                  branch={branch}
                  embedded={embedded}
                  side={side}
                  contactEmail={email}
                />
              </div>
            );
          })}
        </ScrollReveal>
        <ScrollReveal
          delay={0.15}
          className={`z-[-1] hidden lg:block opacity-50 lg:opacity-100 absolute left-1/2 ${hasThreeBranchMap ? "top-1/2 -translate-x-1/2" : "top-1/2 lg:top-[calc(50%+68px)] -translate-1/2 lg:-translate-x-1/2"} w-full lg:max-w-[941] h-auto ${embedded ? "h-full" : ""} `}
        >
          <div
            style={
              hasThreeBranchMap ? { transform: "translateY(-50%)" } : undefined
            }
          >
            <Image
              src={mediaUrl(lightMap)}
              alt={mediaAlt(lightMap, mapAlt)}
              width={941}
              height={627}
              className="dark:hidden"
            />
            {mapImageDark && (
              <Image
                src={mediaUrl(mapImageDark)}
                alt={mediaAlt(mapImageDark, mapAlt)}
                width={941}
                height={627}
                className="hidden dark:block"
              />
            )}
          </div>
        </ScrollReveal>
        <MapConnectors branches={branches} embedded={embedded} />
      </Container>
    </section>
  );
}
