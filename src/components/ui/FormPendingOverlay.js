"use client";

import {AnimatePresence, motion, useReducedMotion} from "framer-motion";

export default function FormPendingOverlay({open}) {
    const reduceMotion = useReducedMotion();
    const fade = {duration: reduceMotion ? 0 : 0.2};

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    initial={{opacity: 0}}
                    animate={{opacity: 1}}
                    exit={{opacity: 0}}
                    transition={fade}
                    role="status"
                    aria-live="polite"
                    aria-busy="true"
                    className="absolute inset-0 z-20 flex items-center justify-center overflow-hidden rounded-[inherit] bg-black/60 px-5 py-4 backdrop-blur-sm md:px-8"
                >
                    <div className="flex flex-col items-center gap-3 rounded-[20] bg-background px-8 py-8 text-center md:rounded-[30] md:px-12 md:py-10">
                        <span
                            className={`size-10 rounded-full border-2 border-foreground/20 border-t-primary ${reduceMotion ? "" : "animate-spin"}`}
                            aria-hidden
                        />
                        <p className="font-helvetica text-sm font-bold text-foreground md:text-base">
                            Отправляем заявку
                        </p>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
