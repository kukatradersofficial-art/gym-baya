import {createPortal} from 'react-dom';
import {MessageCircle, Phone} from 'lucide-react';
import {GYM_INFO, buildWhatsAppUrl} from '../data/gymData';

export function MobileStickyBar() {
  const trialWhatsappUrl = buildWhatsAppUrl(
    'Hi Shree Ram Gym and Fitness, I would like to claim my 3-Day Free Pass near Sai Green City, Chandkhuri.'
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
      <div className="pointer-events-auto gloss-surface w-full max-w-[440px] md:w-auto md:max-w-none border border-white/[0.16] bg-[#0A0A0C]/95 backdrop-blur-xl px-2.5 py-2 md:px-4 md:py-2 rounded-full shadow-[0_14px_42px_rgba(0,0,0,0.85)] flex items-center justify-between gap-2 md:gap-3">
        {/* Desktop direct club identity & phone number */}
        <div className="hidden md:flex items-center gap-2.5 pl-2 pr-3 border-r border-white/[0.1] whitespace-nowrap">
          <span className="h-2 w-2 rounded-full bg-[#FF4500]" aria-hidden="true" />
          <span className="font-display text-xs font-bold tracking-[0.06em] uppercase text-white">
            {GYM_INFO.brandName}
          </span>
          <span className="font-mono-tabular text-xs text-[#A1A1AA]">
            {GYM_INFO.phoneDisplay}
          </span>
        </div>

        {/* Permanent Call Button (Mobile + Desktop) */}
        <a
          href={GYM_INFO.telHref}
          data-cursor="CALL"
          className="gloss-surface gloss-interactive touch-manipulation flex-1 md:flex-none inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-[40px] px-4 md:px-5 rounded-full border border-white/18 bg-[#141418] hover:border-white/40 active:scale-[0.96] text-xs sm:text-sm md:text-xs font-semibold text-white transition-all whitespace-nowrap"
        >
          <Phone className="w-4 h-4 text-[#FF4500] shrink-0" />
          <span>Call Now</span>
        </a>

        {/* Permanent WhatsApp Button (Mobile + Desktop) */}
        <a
          href={trialWhatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="CHAT"
          className="btn-kinetic touch-manipulation flex-1 md:flex-none inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-[40px] px-4 md:px-5 rounded-full bg-[#FF4500] hover:bg-[#E63E00] active:scale-[0.96] text-xs sm:text-sm md:text-xs font-semibold text-white transition-all whitespace-nowrap"
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          <span>WhatsApp</span>
        </a>
      </div>
    </div>
  );

  if (typeof document === 'undefined') {
    return dock;
  }

  return createPortal(dock, document.body);
}
