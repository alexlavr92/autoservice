"use client";

import Button from "@/components/ui/Button";
import Icon from "@/components/icons/Icon";
import { useModalStore } from "../../../../public/store/useModalStore";

function getDisplayAddress(address = "") {
  return String(address)
    .replace(/^г\.\s*Краснодар,?\s*/i, "")
    .replace(/,\s*(д\.)/i, ",\n$1")
    .trim();
}

export default function BranchCard({
  branch,
  embedded = false,
  side,
  contactEmail = "",
}) {
  const phoneHref = `tel:${String(branch.phone || "").replace(/\D/g, "")}`;
  const openPanorama = useModalStore((s) => s.openPanorama);
  const email = branch.email || contactEmail;
  const displayAddress = getDisplayAddress(branch.address);
  const displayAddressLines = displayAddress.split("\n");

  const actionButtons = (
    <>
      <Button
        type="button"
        variant="transparent"
        className={`w-full ${embedded ? "bg-background-secondary" : "bg-background"} min-h-10 px-3 text-transparent-btn-text min-w-[200]! md:min-w-[276]! hover:bg-primary hover:text-foreground-fixed lg:px-5 lg:text-base`}
        onClick={() => openPanorama(branch.panoramaUrl)}
      >
        Смотреть панораму
      </Button>
      <Button
        href={branch.mapUrl}
        variant="primary"
        className="w-full px-3 min-h-[40]! min-w-[200]! md:min-w-[276]! hover:text-primary-light lg:text-base"
        target={branch.mapUrl?.startsWith("http") ? "_blank" : undefined}
      >
        Открыть на Яндекс карте
      </Button>
    </>
  );

  return (
    <div className="flex w-full flex-col items-center text-center md:text-left md:grid md:grid-cols-[minmax(0,1fr)_276px] md:items-center md:gap-10 lg:flex lg:w-full lg:flex-col lg:gap-0 lg:text-center">
      <div className="flex w-full flex-col items-center md:items-start lg:items-center">
        <h3
          data-branch-title={side}
          data-branch-address={side}
          className="max-w-[250px] whitespace-pre-line font-heading text-xl font-medium leading-tight tracking-tight text-foreground md:text-2xl"
        >
          <span data-branch-address-line={side}>{displayAddressLines[0]}</span>
          {displayAddressLines.slice(1).length > 0 && (
            <>
              <br />
              {displayAddressLines.slice(1).join("\n")}
            </>
          )}
        </h3>

        <a
          href={phoneHref}
          className="mt-3 inline-flex items-center gap-2 font-helvetica text-sm text-foreground transition hover:text-primary-light"
        >
          <Icon
            name="phone-filled"
            className="size-4 shrink-0 text-primary-light"
          />
          <span>{branch.phone}</span>
        </a>

        {email && (
          <a
            href={`mailto:${email}`}
            className="mt-1.5 inline-flex items-center gap-2 font-helvetica text-sm text-foreground transition hover:text-primary-light"
          >
            <Icon name="mail" className="size-4 shrink-0 text-primary-light" />
            <span>{email}</span>
          </a>
        )}
      </div>

      <div className="mt-4 flex w-full max-w-[276px] flex-col items-center gap-2.5 md:mt-0 lg:mt-4">
        {actionButtons}
      </div>
    </div>
  );
}
