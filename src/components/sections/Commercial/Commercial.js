// components/sections/CommercialSection.js
"use client";

import { useState } from "react";
import Image from "next/image";
import Icon from "@/components/icons/Icon";
import Button from "@/components/ui/Button";
import PhoneInput, { getCleanPhone } from "@/components/ui/PhoneInput";
import Select from "@/components/ui/Select";
import FieldError from "@/components/ui/FieldError";
import LegalLink from "@/components/ui/LegalLink";
import SectionTitle from "@/components/ui/SectionTitle";
import { Container } from "@/components/Container";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import ScrollReveal from "@/components/ui/ScrollReveal";
import FormPendingOverlay from "@/components/ui/FormPendingOverlay";
import FormSuccessOverlay from "@/components/ui/FormSuccessOverlay";
import HoneypotField from "@/components/ui/HoneypotField";
import { useModalStore } from "../../../../public/store/useModalStore";
import { mediaAlt, mediaUrl } from "@/lib/media";
import { collectFormErrors } from "@/lib/formValidation";
import { honeypotValue, leadSuccessNotice, submitLead, SUBMIT_ERROR_MESSAGE } from "@/lib/submitLead";
import { InvisibleCaptcha, useInvisibleCaptcha } from "@/lib/useInvisibleCaptcha";

export default function Commercial({ data }) {
    const { mark, title, subtitle, cta, backgroundImage, limitations, form } = data;
    const openModal = useModalStore((s) => s.openModal);

    const [name, setName] = useState("");
    const [phoneDigits, setPhoneDigits] = useState("");
    const [carBrand, setCarBrand] = useState("");
    const [consent, setConsent] = useState(false);
    const [errors, setErrors] = useState({});
    const [successNotice, setSuccessNotice] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { captchaContainerId, executeCaptcha } = useInvisibleCaptcha();

    const isMobileOrTablet = useMediaQuery('(max-width: 1278px)');


    const clearError = (field) => {
        setErrors((prev) => {
            if (!prev[field]) return prev;
            const next = { ...prev };
            delete next[field];
            return next;
        });
    };

    const handleNameChange = (e) => {
        setName(e.target.value);
        clearError("name");
    };

    const handlePhoneChange = (digits) => {
        setPhoneDigits(digits);
        clearError("phone");
    };

    const handleCarBrandChange = (val) => {
        setCarBrand(val);
        clearError("carBrand");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isSubmitting) return;

        const validationErrors = collectFormErrors(form.errors, { name, phoneDigits, carBrand, consent });
        setErrors(validationErrors);

        if (Object.keys(validationErrors).length > 0) {
            return;
        }

        const payload = {
            type: "commercial",
            name: name.trim(),
            phone: getCleanPhone(phoneDigits),
            carBrand,
            website: honeypotValue(e.currentTarget),
        };

        setIsSubmitting(true);
        try {
            payload.captchaToken = await executeCaptcha();
            const result = await submitLead(payload);
            setSuccessNotice(leadSuccessNotice(result, form.successMessage));
            setName("");
            setPhoneDigits("");
            setCarBrand("");
            setConsent(false);
        } catch {
            setErrors((prev) => ({ ...prev, submit: SUBMIT_ERROR_MESSAGE }));
        } finally {
            setIsSubmitting(false);
        }
    };

    const fieldInputClass = (hasError) =>
        `w-full rounded-full border bg-transparent text-foreground-fixed px-5 py-3 md:py-3.5 h-[44] md:h-[54] font-helvetica text-sm lg:text-base outline-none placeholder:text-foreground-fixed focus:placeholder:text-transparent transition-colors ${hasError ? "border-primary" : "border-white/20 focus:border-foreground-fixed"
        }`;

    const renderField = (field) => {
        let control = null;

        if (field.type === "text") {
            control = (
                <input
                    type="text"
                    value={name}
                    onChange={handleNameChange}
                    placeholder={field.placeholder}
                    className={fieldInputClass(!!errors.name)}
                />
            );
        } else if (field.type === "tel") {
            control = (
                <PhoneInput
                    value={phoneDigits}
                    onChange={handlePhoneChange}
                    placeholder={field.placeholder}
                    className={fieldInputClass(!!errors.phone)}
                />
            );
        } else if (field.type === "select") {
            control = (
                <Select
                    options={field.options ?? []}
                    value={carBrand}
                    onChange={handleCarBrandChange}
                    placeholder={field.placeholder}
                    error={!!errors.carBrand}
                    variant="pill"
                />
            );
        }

        return (
            <div key={field.name} className={'min-w-0 lg:max-w-[320px] w-full relative'}>
                <label className="block text-sm lg:text-base font-helvetica font-bold text-foreground-fixed mb-2.5 lg:mb-3.5">
                    {field.label}
                    {field.required && <span className="text-primary"> *</span>}
                </label>
                {control}
                <FieldError className="absolute left-0 top-full mt-1.5 whitespace-nowrap">
                    {errors[field.name]}
                </FieldError>
            </div>
        );
    };

    return (
        <section className="relative py-[80] md:py-[90] lg:pt-[150] lg:pb-[60]">
            <div className="absolute inset-0 -z-10 overflow-hidden">
                <Image src={mediaUrl(backgroundImage)} alt={mediaAlt(backgroundImage)} fill className="object-cover" />
                <div className="absolute inset-0 bg-black/40" />
            </div>

            <Container className="relative flex flex-col justify-between">
                <div className={'w-full ml-0 lg:w-1/2 lg:ml-auto text-center lg:text-left '}>
                    <SectionTitle
                        variant={isMobileOrTablet ? 'center' : "left"}
                        mark={mark}
                        title={title}
                        subtitle={subtitle}
                        titleColor={'text-foreground-fixed'}
                        subtitleClass={`!mx-0 ${isMobileOrTablet ? 'text-center' : 'text-left'} !text-foreground-fixed`}
                    />

                    {cta && (
                        <button
                            type="button"
                            onClick={() => openModal('commercial', data)}
                            className="inline-block mt-7 lg:mt-3 text-sm md:text-lg text-foreground-fixed underline underline-offset-4 hover:text-primary transition-colors cursor-pointer"
                        >
                            {cta.label}
                        </button>
                    )}
                </div>

                <ScrollReveal stagger className="flex justify-center mt-[30] lg:mt-4 lg:justify-start gap-12">
                    {limitations.map((item, i) => (
                        <div key={i} className="flex flex-col items-center text-center gap-3.5 max-w-[250px] lg:items-start lg:text-left">
                            <span className="shrink-0 size-[30] md:size-[50] rounded-full bg-primary flex items-center justify-center">
                                <Image src={mediaUrl(item.image)} width={40} height={40} className="text-white size-[25] md:size-[40]" alt={mediaAlt(item.image, item.alt)} />
                            </span>
                            <p className="text-sm lg:text-lg font-helvetica text-foreground-fixed leading-tight whitespace-pre-line">
                                {item.text}
                            </p>
                        </div>
                    ))}
                </ScrollReveal>

                <ScrollReveal delay={0.15}>
                    <form
                        onSubmit={handleSubmit}
                        noValidate
                        className="relative mt-8 lg:mt-10 px-[25] py-[30] rounded-[30] w-full mx-auto lg:mx-0 max-w-[450] lg:max-w-none bg-black/60 p-6 lg:p-[50]"
                    >
                        <HoneypotField />
                        <InvisibleCaptcha id={captchaContainerId} />
                        <div className="flex flex-col lg:flex-row lg:flex-wrap lg:items-end lg:gap-x-7 lg:gap-y-8">
                            <div className="order-1 flex flex-col gap-5 min-w-0 flex-1 lg:flex-row lg:items-end lg:gap-6">
                                {form.fields.map(renderField)}
                            </div>
                            {form.consent && (
                                <div className="relative order-2 mt-6 w-full lg:order-3 lg:mt-0 lg:basis-full">
                                    <label className="flex cursor-pointer items-center justify-start gap-2.5 font-helvetica text-sm text-foreground-fixed md:text-base">
                                        <span
                                            className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded border p-1 transition-colors md:size-7 ${errors.consent
                                                ? "border-primary"
                                                : consent
                                                    ? "border-primary bg-primary"
                                                    : "border-white/40"
                                                }`}
                                        >
                                            {consent && (
                                                <Icon name="square" className="size-5 md:size-6" />
                                            )}
                                        </span>
                                        <input
                                            type="checkbox"
                                            checked={consent}
                                            onChange={(e) => {
                                                setConsent(e.target.checked);
                                                clearError("consent");
                                            }}
                                            className="sr-only"
                                        />
                                        <span>
                                            <span className="inline">{form.consent.label} </span>
                                            <LegalLink
                                                slug={form.consent.slug}
                                                className="border-b border-foreground-fixed pb-px hover:text-primary"
                                            >
                                                {form.consent.linkText}
                                            </LegalLink>
                                        </span>
                                    </label>
                                    <FieldError className="absolute left-0 top-full mt-1.5 whitespace-nowrap">
                                        {errors.consent}
                                    </FieldError>
                                </div>
                            )}
                            <div className="relative order-3 mt-6 w-full shrink-0 lg:order-2 lg:mt-0 lg:w-auto">
                                <Button type="submit" disabled={isSubmitting} className="mx-auto mt-0 w-full min-w-0 shrink-0 px-10 py-4 md:max-w-[213] lg:mx-0 lg:ml-auto lg:w-auto lg:min-w-[200] lg:max-w-none xl:min-w-[260]">
                                    {form.submitLabel}
                                </Button>
                                <FieldError className="absolute left-0 top-full mt-1.5">
                                    {errors.submit}
                                </FieldError>
                            </div>
                        </div>
                        <FormPendingOverlay open={isSubmitting} />
                        <FormSuccessOverlay
                            open={successNotice != null}
                            onClose={() => setSuccessNotice(null)}
                            message={successNotice?.message}
                            warning={successNotice?.warning}
                            cardClassName="py-4 md:py-6"
                        />
                    </form>
                </ScrollReveal>
            </Container>
        </section>
    );
}