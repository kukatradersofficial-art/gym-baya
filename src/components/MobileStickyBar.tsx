import {createPortal} from 'react-dom';
import {motion} from 'motion/react';
import {MessageCircle, Phone} from 'lucide-react';
import {GYM_INFO, buildWhatsAppUrl} from '../data/gymData';

export function MobileStickyBar() {
  const trialWhatsappUrl = buildWhatsAppUrl(
    'Hi MAX FITNESS HIRIYUR, I would like to claim my 3-Day Free Pass on Sri Shyla Road, Hiriyur.'
  );

  const dock = (
    <div
      role="region"
      aria-label="Permanent quick contact bar"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 60,
        paddingBottom: 'max(12px, env(safe-area-inset-bottom))',
      }}
      className="pointer-events-none flex justify-center px-3 pt-2 md:pb-4"
    >
      <motion.div
        initial={{y: 88, opacity: 0, scale: 0.92}}
        animate={{y: 0, opacity: 1, scale: 1}}
        transition={{
          type: 'spring',
          stiffness: 220,
          damping: 24,
          delay: 0.65,
        }}
        className="pointer-events-auto liquid-glass-bar liquid-glass-sheen w-full max-w-[440px] md:w-auto md:max-w-none border border-white/[0.2] hover:border-white/[0.32] px-2.5 py-2 md:px-4 md:py-2 rounded-full flex items-center justify-between gap-2 md:gap-3 overflow-hidden shadow-[0_18px_42px_-12px_rgba(0,0,0,0.85)] transition-colors duration-300 will-change-transform"
      >
        {/* Desktop direct club identity & phone number */}
        <div className="hidden md:flex items-center gap-2.5 pl-2 pr-3 border-r border-white/[0.1] whitespace-nowrap">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <motion.span
              animate={{scale: [1, 2.2, 1], opacity: [0.7, 0, 0.7]}}
              transition={{duration: 2.2, repeat: Infinity, ease: 'easeInOut'}}
              className="absolute inline-flex h-full w-full rounded-full bg-[#FF4500]"
            />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF4500]" />
          </span>
          <span className="font-display text-xs font-bold tracking-[0.06em] uppercase text-white">
            {GYM_INFO.brandName}
          </span>
          <span className="font-mono-tabular text-xs text-[#A1A1AA]">
            {GYM_INFO.phoneDisplay}
          </span>
        </div>

        {/* Permanent Call Button (Mobile + Desktop) */}
        <motion.a
          href={GYM_INFO.telHref}
          data-cursor="CALL"
          whileHover={{y: -2, scale: 1.03}}
          whileTap={{scale: 0.93}}
          transition={{type: 'spring', stiffness: 420, damping: 22}}
          className="group gloss-surface gloss-interactive touch-manipulation flex-1 md:flex-none inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-[40px] px-4 md:px-5 rounded-full border border-white/18 bg-[#141418] hover:border-[#38BDF8]/65 hover:shadow-[0_10px_24px_-8px_rgba(56,189,248,0.4)] text-xs sm:text-sm md:text-xs font-semibold text-white transition-[border-color,box-shadow] duration-200 whitespace-nowrap"
        >
          <Phone className="w-4 h-4 text-[#38BDF8] shrink-0 transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
          <span>Call Now</span>
        </motion.a>

        {/* Permanent WhatsApp Button (Mobile + Desktop) */}
        <motion.a
          href={trialWhatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="CHAT"
          whileHover={{y: -2, scale: 1.03}}
          whileTap={{scale: 0.93}}
          transition={{type: 'spring', stiffness: 420, damping: 22}}
          className="group btn-kinetic touch-manipulation flex-1 md:flex-none inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-[40px] px-4 md:px-5 rounded-full bg-[#16A34A] hover:bg-[#15803D] hover:shadow-[0_10px_24px_-8px_rgba(22,163,74,0.6)] text-xs sm:text-sm md:text-xs font-semibold text-white transition-[background-color,box-shadow] duration-200 whitespace-nowrap"
        >
          <MessageCircle className="w-4 h-4 shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6" />
          <span>WhatsApp</span>
        </motion.a>
      </motion.div>
    </div>
  );

  if (typeof document === 'undefined') {
    return dock;
  }

  return createPortal(dock, document.body);
}
