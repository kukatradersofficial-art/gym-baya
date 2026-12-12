import React, {useEffect, useMemo, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowUpRight, CheckCircle2, X} from 'lucide-react';
import {GYM_INFO, buildWhatsAppUrl} from '../data/gymData';

interface TrialModalProps {
  open: boolean;
  onClose: () => void;
}

const GOALS = [
  'Strength Training',
  'Cardio & Fat Loss',
  'Personal Training (Coach Jeeva)',
  'Diet & Nutrition Coaching',
];

const TIME_SLOTS = [
  'Early Morning (5:00 AM – 8:00 AM)',
  'Morning Session (8:00 AM – 12:00 PM)',
  'Afternoon Session (12:00 PM – 5:00 PM)',
  'Evening Session (5:00 PM – 9:00 PM)',
];

export function TrialModal({open, onClose}: TrialModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [goal, setGoal] = useState(GOALS[0]);
  const [slot, setSlot] = useState(TIME_SLOTS[0]);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const whatsappUrl = useMemo(() => {
    const cleanName = name.trim() || 'Guest';
    const cleanPhone = phone.trim();
    const lines = [
      'Hi MAX FITNESS HIRIYUR, I would like to claim my 3-Day Free Pass on Sri Shyla Road, Hiriyur.',
      `• Name: ${cleanName}`,
      cleanPhone ? `• Phone: ${cleanPhone}` : null,
      `• Goal: ${goal}`,
      `• Preferred Slot: ${slot}`,
    ].filter(Boolean);
    return buildWhatsAppUrl(lines.join('\n'));
  }, [goal, name, phone, slot]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const digits = phone.replace(/\D/g, '');

    if (trimmedName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (digits.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setError('');
    setSubmitted(true);
  };

  const handleClose = () => {
    setSubmitted(false);
    setError('');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="trial-modal-title"
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6"
        >
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.2}}
            onClick={handleClose}
            className="modal-backdrop-blur absolute inset-0 bg-[#0A0A0C]/85 backdrop-blur-sm"
          />

          <motion.div
            initial={{opacity: 0, y: 36, scale: 0.94}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 20, scale: 0.95}}
            transition={{type: 'spring', stiffness: 320, damping: 28}}
            className="liquid-glass relative z-10 w-full max-w-lg rounded-2xl border border-white/18 p-6 sm:p-8 max-h-[90vh] overflow-y-auto shadow-[0_28px_72px_-16px_rgba(0,0,0,0.9)]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-5">
              <div>
                <p className="font-mono-tabular text-xs text-[#38BDF8] font-medium">
                  Sri Shyla Road · Hiriyur, Karnataka 577598
                </p>
                <h2
                  id="trial-modal-title"
                  className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white"
                >
                  Claim Your 3-Day Free Pass
                </h2>
              </div>
              <motion.button
                type="button"
                whileHover={{rotate: 90, scale: 1.06}}
                whileTap={{scale: 0.88}}
                transition={{type: 'spring', stiffness: 360, damping: 22}}
                onClick={handleClose}
                data-cursor="CLOSE"
                aria-label="Close trial modal"
                className="gloss-interactive inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/[0.05] hover:bg-white/10 text-[#A1A1AA] hover:text-white transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {submitted ? (
                <motion.div
                  key="trial-submitted"
                  initial={{opacity: 0, y: 14, scale: 0.98}}
                  animate={{opacity: 1, y: 0, scale: 1}}
                  exit={{opacity: 0, y: -10, scale: 0.98}}
                  transition={{duration: 0.3, ease: [0.22, 1, 0.36, 1]}}
                  className="pt-6 space-y-5"
                >
                  <div className="flex items-start gap-3 rounded-xl border border-[#22C55E]/40 bg-[#22C55E]/10 p-4">
                    <motion.span
                      initial={{scale: 0.4, rotate: -25}}
                      animate={{scale: 1, rotate: 0}}
                      transition={{type: 'spring', stiffness: 420, damping: 18, delay: 0.08}}
                      className="shrink-0 mt-0.5 inline-flex"
                    >
                      <CheckCircle2 className="w-5 h-5 text-[#22C55E]" />
                    </motion.span>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        Your 3-Day Trial Details Are Ready
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#D4D4D8]">
                        Tap below to send your pre-filled pass request directly to Coach{' '}
                        {GYM_INFO.coachName} at MAX FITNESS HIRIYUR on WhatsApp (
                        {GYM_INFO.phoneDisplay}) for floor check-in.
                      </p>
                    </div>
                  </div>

                  <dl className="divide-y divide-white/[0.08] border-t border-b border-white/[0.08] text-xs sm:text-sm">
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#A1A1AA]">Member</dt>
                      <dd className="font-medium text-white">{name}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#A1A1AA]">Mobile</dt>
                      <dd className="font-mono-tabular text-white">{phone}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#A1A1AA]">Focus</dt>
                      <dd className="text-white">{goal}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#A1A1AA]">Preferred Slot</dt>
                      <dd className="text-[#38BDF8] text-right">{slot}</dd>
                    </div>
                  </dl>

                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <motion.a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{y: -2, scale: 1.02}}
                      whileTap={{scale: 0.95}}
                      transition={{type: 'spring', stiffness: 400, damping: 22}}
                      data-cursor="SEND"
                      className="group btn-kinetic flex-1 inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-full bg-[#16A34A] hover:bg-[#15803D] hover:shadow-[0_12px_26px_-8px_rgba(22,163,74,0.6)] text-white text-xs sm:text-sm font-semibold transition-all whitespace-nowrap"
                    >
                      <span>Confirm via WhatsApp</span>
                      <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </motion.a>
                    <motion.button
                      type="button"
                      whileHover={{y: -1}}
                      whileTap={{scale: 0.95}}
                      onClick={() => setSubmitted(false)}
                      data-cursor="EDIT"
                      className="gloss-interactive min-h-[46px] px-5 py-2.5 rounded-full border border-white/20 hover:border-white text-xs font-semibold text-[#D4D4D8] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Edit Details
                    </motion.button>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="trial-form"
                  initial={{opacity: 0, y: 10}}
                  animate={{opacity: 1, y: 0}}
                  exit={{opacity: 0, y: -10}}
                  transition={{duration: 0.25, ease: [0.22, 1, 0.36, 1]}}
                  onSubmit={handleSubmit}
                  noValidate
                  className="pt-6 space-y-5"
                >
                  <div>
                    <label
                      htmlFor="trial-name"
                      className="block font-mono-tabular text-xs text-[#A1A1AA] mb-2"
                    >
                      Full Name
                    </label>
                    <input
                      id="trial-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Arjun Sharma"
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#0A0A0C] border border-white/12 focus:border-[#E50914] text-sm text-white placeholder:text-[#71717A] outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="trial-phone"
                      className="block font-mono-tabular text-xs text-[#A1A1AA] mb-2"
                    >
                      Mobile / WhatsApp Number
                    </label>
                    <input
                      id="trial-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g., +91 98765 43210"
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#0A0A0C] border border-white/12 focus:border-[#E50914] font-mono-tabular text-sm text-white placeholder:text-[#71717A] outline-none transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="trial-goal"
                        className="block font-mono-tabular text-xs text-[#A1A1AA] mb-2"
                      >
                        Training Goal
                      </label>
                      <select
                        id="trial-goal"
                        value={goal}
                        onChange={(e) => setGoal(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0A0A0C] border border-white/12 focus:border-[#E50914] text-sm text-white outline-none transition-colors"
                      >
                        {GOALS.map((g) => (
                          <option key={g} value={g} className="bg-[#0A0A0C]">
                            {g}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="trial-slot"
                        className="block font-mono-tabular text-xs text-[#A1A1AA] mb-2"
                      >
                        Preferred Window
                      </label>
                      <select
                        id="trial-slot"
                        value={slot}
                        onChange={(e) => setSlot(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0A0A0C] border border-white/12 focus:border-[#E50914] text-sm text-white outline-none transition-colors"
                      >
                        {TIME_SLOTS.map((s) => (
                          <option key={s} value={s} className="bg-[#0A0A0C]">
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {error && (
                    <motion.p
                      initial={{opacity: 0, x: -6}}
                      animate={{opacity: 1, x: [0, -4, 4, -2, 0]}}
                      transition={{duration: 0.3}}
                      role="alert"
                      className="text-xs font-medium text-[#E50914]"
                    >
                      {error}
                    </motion.p>
                  )}

                  <div className="pt-2 space-y-3">
                    <motion.button
                      type="submit"
                      whileHover={{y: -2, scale: 1.02}}
                      whileTap={{scale: 0.96}}
                      transition={{type: 'spring', stiffness: 400, damping: 22}}
                      data-cursor="BOOK"
                      className="btn-kinetic w-full min-h-[48px] rounded-full bg-[#E50914] hover:bg-[#B80710] hover:shadow-[0_14px_30px_-8px_rgba(229,9,20,0.68)] text-white text-xs sm:text-sm font-semibold transition-all cursor-pointer"
                    >
                      Generate My 3-Day Pass
                    </motion.button>

                    <motion.a
                      href={buildWhatsAppUrl(
                        'Hi MAX FITNESS HIRIYUR, I would like to book my 3-Day Free Trial on Sri Shyla Road, Hiriyur.'
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{x: 2}}
                      whileTap={{scale: 0.97}}
                      data-cursor="CHAT"
                      className="group w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-mono-tabular text-[#A1A1AA] hover:text-white transition-colors"
                    >
                      <span>Or message {GYM_INFO.phoneDisplay} directly on WhatsApp</span>
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </motion.a>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
