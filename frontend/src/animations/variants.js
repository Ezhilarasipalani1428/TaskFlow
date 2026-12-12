/** Shared Framer Motion variants. Timings stay inside 180-350ms. */

export const EASE = [0.22, 1, 0.36, 1];

export const spring = { type: 'spring', stiffness: 420, damping: 34, mass: 0.7 };

export const pageVariants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.28, ease: EASE } },
  exit: { opacity: 0, y: -6, transition: { duration: 0.18, ease: EASE } },
};

export const fadeVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.22, ease: EASE } },
  exit: { opacity: 0, transition: { duration: 0.15, ease: EASE } },
};

export const containerVariants = {
  initial: {},
  animate: { transition: { staggerChildren: 0.045, delayChildren: 0.04 } },
  exit: {},
};

export const itemVariants = {
  initial: { opacity: 0, y: 12, scale: 0.99 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.26, ease: EASE },
  },
  exit: { opacity: 0, y: -6, scale: 0.99, transition: { duration: 0.16, ease: EASE } },
};

export const modalVariants = {
  initial: { opacity: 0, scale: 0.97, y: 12 },
  animate: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.24, ease: EASE } },
  exit: { opacity: 0, scale: 0.98, y: 8, transition: { duration: 0.16, ease: EASE } },
};

export const backdropVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.18 } },
  exit: { opacity: 0, transition: { duration: 0.14 } },
};

export const dropdownVariants = {
  initial: { opacity: 0, y: -6, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.18, ease: EASE } },
  exit: { opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.12, ease: EASE } },
};

export const panelVariants = {
  initial: { x: 24, opacity: 0 },
  animate: { x: 0, opacity: 1, transition: { duration: 0.28, ease: EASE } },
  exit: { x: 24, opacity: 0, transition: { duration: 0.18, ease: EASE } },
};
