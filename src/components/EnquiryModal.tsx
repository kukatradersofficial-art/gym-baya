import {useEffect} from 'react';
import {createPortal} from 'react-dom';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowUpRight, MessageCircle, X} from 'lucide-react';
import {buildWhatsAppUrl, type MembershipTier} from '../data/gymData';

interface EnquiryModalProps {
  tier: MembershipTier | null;
  onClose: () => void;
}

const MODAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function EnquiryModal({tier, onClose}: EnquiryModalProps) {
  const isOpen = tier !== null;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (typeof document === 'undefined') {
    return null;
  }

  const isPersonalTrainer = tier?.category === 'personal';
  const categoryLabel = isPersonalTrainer ? 'Personal Trainer' : 'Strength Training Membership';
  const whatsappHref = tier ? buildWhatsAppUrl(tier.whatsappMessage) : '#';

  return createPortal(
    <AnimatePresence>
      {isOpen && tier && (
        <motion.div
          key="enquiry-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="enquiry-modal-title"
          aria-describedby="enquiry-modal-subtitle"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.24, ease: MODAL_EASE}}
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 sm:p-6"
        >
          {/* Crisp dark atmospheric backdrop (outside-click dismiss, zero full-screen blur cost) */}
          <div
            onClick={onClose}
            className="absolute inset-0 bg-[#070709]/88"
          />

          {/* Cinematic MAX FITNESS Enquiry Card */}
          <motion.div
            key={tier.id}
            initial={{opacity: 0, scale: 0.94, y: 14}}
            animate={{opacity: 1, scale: 1, y: 0}}
            exit={{opacity: 0, scale: 0.96, y: 8}}
            transition={{duration: 0.28, ease: MODAL_EASE}}
            onClick={(event) => event.stopPropagation()}
            className="liquid-glass relative z-10 w-full max-w-[440px] rounded-2xl border border-white/[0.14] bg-[#0D0D11]/95 p-6 sm:p-8 overflow-hidden shadow-[0_32px_84px_-18px_rgba(0,0,0,0.94),0_0_48px_-24px_rgba(229,9,20,0.45)]"
          >
            {/* Top signature red hairline accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#E50914] to-transparent opacity-90"
            />

            {/* Subtle top ambient red radial aura (pre-feathered gradient, zero CSS filter blur cost) */}
            <div
              aria-hidden="true"
              style={{
                background:
                  'radial-gradient(56% 56% at 50% 42%, rgba(229, 9, 20, 0.24) 0%, rgba(229, 9, 20, 0.07) 48%, transparent 76%)',
              }}
              className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[380px] h-[240px] rounded-full"
            />

            {/* Header: MAX FITNESS Wordmark + Smooth Close Button */}
            <div className="relative z-10 flex items-center justify-between gap-4">
              <div className="inline-flex items-center gap-2 font-display text-sm sm:text-base font-extrabold tracking-[0.14em] uppercase">
                <span>
                  <span className="text-[#E50914]">MAX</span>{' '}
                  <span className="text-white">FITNESS</span>
                </span>
              </div>

              <motion.button
                type="button"
                onClick={onClose}
                whileHover={{rotate: 90, scale: 1.06}}
                whileTap={{scale: 0.92}}
                transition={{type: 'spring', stiffness: 260, damping: 22}}
                data-cursor="CLOSE"
                aria-label="Close enquiry popup"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-white/[0.1] bg-white/[0.04] hover:bg-white/[0.1] hover:border-white/25 text-[#A1A1AA] hover:text-white transition-colors duration-200 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </motion.button>
            </div>

            {/* Headline & Motivational Copy */}
            <div className="relative z-10 mt-6 text-center">
              <h2
                id="enquiry-modal-title"
                className="font-display text-2xl sm:text-[1.9rem] font-extrabold tracking-tight leading-tight text-white"
              >
                READY TO LEVEL UP?
              </h2>
              <p
                id="enquiry-modal-subtitle"
                className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8]"
              >
                You&apos;re one step closer to your fitness journey.
              </p>
            </div>

            {/* Selected Option Summary Card */}
            <div className="relative z-10 mt-6 rounded-xl border border-white/[0.1] bg-[#0A0A0C]/85 px-5 py-4 text-center">
              <div className="flex items-center justify-center gap-2 font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E50914]">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[#E50914] shadow-[0_0_8px_rgba(229,9,20,0.9)]"
                />
                <span>{categoryLabel}</span>
              </div>
              <div className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                {tier.name}
              </div>
            </div>

            {/* Primary WhatsApp CTA with Subtle Red Glow + Secondary Close Option */}
            <div className="relative z-10 mt-7 flex flex-col items-center gap-3.5">
              <div className="relative w-full">
                <div
                  aria-hidden="true"
                  style={{
                    background:
                      'radial-gradient(62% 72% at 50% 50%, rgba(229, 9, 20, 0.34) 0%, rgba(229, 9, 20, 0.1) 52%, transparent 78%)',
                  }}
                  className="pointer-events-none absolute -inset-4 rounded-full opacity-85 transition-opacity duration-300"
                />
                <motion.a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="WHATSAPP"
                  whileHover={{y: -1.5, scale: 1.015}}
                  whileTap={{scale: 0.975}}
                  transition={{type: 'spring', stiffness: 220, damping: 24}}
                  className="group btn-kinetic relative w-full inline-flex items-center justify-center gap-2.5 min-h-[52px] px-6 py-3.5 rounded-full bg-[#E50914] hover:bg-[#C40812] text-white text-xs sm:text-sm font-bold tracking-[0.08em] uppercase shadow-[0_0_28px_-4px_rgba(229,9,20,0.68),0_14px_30px_-10px_rgba(229,9,20,0.65)] hover:shadow-[0_0_36px_-2px_rgba(229,9,20,0.85),0_16px_34px_-10px_rgba(229,9,20,0.78)] transition-[background-color,box-shadow] duration-300 whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>CONTINUE ON WHATSAPP</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform duration-250 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </motion.a>
              </div>

              <button
                type="button"
                onClick={onClose}
                data-cursor="CLOSE"
                className="px-4 py-1.5 text-xs font-mono-tabular uppercase tracking-[0.14em] text-[#A1A1AA] hover:text-white transition-colors duration-200 cursor-pointer"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
