"use client";

import BranchSocialLinks from "@/components/branches/BranchSocialLinks";
import Icon from "@/components/icons/Icon";
import Modal from "@/components/modals/Modal";
import { useSiteData } from "@/components/SiteDataProvider";
import { useModalStore } from "../../../public/store/useModalStore";

function branchStreet(branch) {
  const address = String(branch.address || "")
    .replace(/^г\.\s*Краснодар,?\s*/i, "")
    .trim();
  const street = address.split(/[\n,]/)[0]?.trim();
  return street || branch.shortName || branch.title || branch.name;
}

export default function BranchContactModal() {
  const { branches } = useSiteData();
  const activeModal = useModalStore((state) => state.activeModal);
  const closeModal = useModalStore((state) => state.closeModal);

  return (
    <Modal
      isOpen={activeModal === "branchContacts"}
      onClose={closeModal}
      variant="branchContacts"
      showClose
    >
      <div className="w-full lg:max-w-[1500] mx-auto rounded-[20] md:rounded-[30] bg-white px-4 py-5 text-black sm:px-6 md:px-8 md:py-7 lg:px-10">
        <h2 className="mb-5 text-center font-helvetica text-lg font-semibold sm:text-left sm:text-base">
          Выберите филиал, в который хотите написать
        </h2>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3 lg:gap-15">
          {branches.map((branch) => (
            <div
              key={branch.id ?? branch.slug}
              className="flex flex-col items-center md:items-start gap-3"
            >
              <div className="flex w-full flex-col items-center gap-1 rounded-lg border border-[#dedede] px-3 py-2 text-center text-sm sm:flex-row sm:justify-between sm:gap-2 sm:text-left">
                <span className="min-w-0 truncate font-helvetica font-semibold">
                  {branchStreet(branch)}
                </span>
                <a
                  href={`tel:${String(branch.phone || "").replace(/\D/g, "")}`}
                  className="inline-flex shrink-0 items-center gap-1.5 font-helvetica text-[11px] md:text-sm underline underline-offset-2"
                >
                  <Icon name="phone-filled" className="size-3" aria-hidden />
                  {branch.phone}
                </a>
              </div>
              <BranchSocialLinks branch={branch} circles />
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
}
