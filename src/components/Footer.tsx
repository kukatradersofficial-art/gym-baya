import {ArrowUpRight} from 'lucide-react';
import {GYM_INFO, buildWhatsAppUrl} from '../data/gymData';

export function Footer() {
  return (
    <footer className="relative z-10 bg-[#0A0A0C] pt-12 pb-28 md:pb-28">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/[0.08]">
          {/* Brand Summary */}
          <div className="md:col-span-5">
            <a
              href="#top"
              className="font-display text-2xl font-bold tracking-tight text-white"
            >
              {GYM_INFO.brandName}
              <span className="text-[#FF4500]">.</span>
            </a>
            <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA] max-w-sm">
              {GYM_INFO.tagline} Rated <span className="text-white font-medium">{GYM_INFO.rating} ★</span> on Google in Chandkhuri, Chhattisgarh.
            </p>
            <p className="mt-3 font-mono-tabular text-xs text-[#71717A]">
              Mon–Sat: 5:30–10:00 AM &amp; 5:30–9:30 PM · Sun Closed
            </p>
          </div>

          {/* Navigation Mirror */}
          <div className="md:col-span-3">
            <p className="font-mono-tabular text-xs text-[#71717A]">Navigate</p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#A1A1AA]">
              <li>
                <a href="#membership" className="hover:text-white transition-colors">
                  Membership Plans
                </a>
              </li>
              <li>
                <a href="#facility" className="hover:text-white transition-colors">
                  The Facility
                </a>
              </li>
              <li>
                <a href="#training" className="hover:text-white transition-colors">
                  Training Disciplines
                </a>
              </li>
              <li>
                <a href="#planner" className="hover:text-white transition-colors">
                  BMI &amp; Calorie Planner
                </a>
              </li>
              <li>
                <a href="#stories" className="hover:text-white transition-colors">
                  Member Success Stories
                </a>
              </li>
              <li>
                <a href="#location" className="hover:text-white transition-colors">
                  Hours &amp; Location
                </a>
              </li>
            </ul>
          </div>

          {/* Contact & Location */}
          <div className="md:col-span-4">
            <p className="font-mono-tabular text-xs text-[#71717A]">Chandkhuri Club</p>
            <p className="mt-4 text-sm leading-relaxed text-[#D4D4D8]">{GYM_INFO.addressFull}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono-tabular text-xs">
              <a
                href={GYM_INFO.telHref}
                className="text-white hover:text-[#FF4500] transition-colors"
              >
                {GYM_INFO.phoneDisplay}
              </a>
              <a
                href={buildWhatsAppUrl(
                  'Hi Shree Ram Gym and Fitness, I have an enquiry about joining near Sai Green City, Chandkhuri.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#FF4500] hover:text-white transition-colors"
              >
                <span>WhatsApp</span>
                <ArrowUpRight className="w-3 h-3" />
              </a>
              <a
                href={GYM_INFO.googleMapsShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#A1A1AA] hover:text-white transition-colors"
              >
                <span>Google Maps</span>
                <ArrowUpRight className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#71717A]">
          <p>
            © {new Date().getFullYear()} {GYM_INFO.fullBrandName}. All rights reserved.
          </p>
          <p className="font-mono-tabular">Chandkhuri · Jugesar, Chhattisgarh 492101</p>
        </div>
      </div>
    </footer>
  );
}
