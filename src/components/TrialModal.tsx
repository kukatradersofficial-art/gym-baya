import React, {useEffect, useMemo, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowUpRight, CheckCircle2, X} from 'lucide-react';
import {GYM_INFO, buildWhatsAppUrl} from '../data/gymData';

interface TrialModalProps {
  open: boolean;
  onClose: () => void;
}

const GOALS = [
  'Strength & Hypertrophy',
  'Fat Loss / Body Transformation',
  'Functional Conditioning',
  '1-on-1 Personal Training',
];

const TIME_SLOTS = [
  'Morning Batch 1 (5:30 AM – 8:00 AM)',
  'Morning Batch 2 (8:00 AM – 10:00 AM)',
  'Evening Batch 1 (5:30 PM – 7:30 PM)',
  'Evening Batch 2 (7:30 PM – 9:30 PM)',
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
      'Hi Shree Ram Gym and Fitness, I would like to claim my 3-Day Free Pass near Sai Green City, Chandkhuri.',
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
            className="absolute inset-0 bg-[#0A0A0C]/85 backdrop-blur-sm"
          />

          <motion.div
            initial={{opacity: 0, y: 18, scale: 0.97}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 10, scale: 0.97}}
            transition={{duration: 0.26, ease: [0.16, 1, 0.3, 1]}}
            className="gloss-surface relative z-10 w-full max-w-lg rounded-2xl border border-white/14 bg-[#121215]/96 backdrop-blur-xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-5">
              <div>
                <p className="font-mono-tabular text-xs text-[#FF4500] font-medium">
                  Chandkhuri, Jugesar · Chhattisgarh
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
                whileTap={{scale: 0.92}}
                onClick={handleClose}
                data-cursor="CLOSE"
                aria-label="Close trial modal"
                className="gloss-interactive inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/[0.05] hover:bg-white/10 text-[#A1A1AA] hover:text-white transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {submitted ? (
              <div className="pt-6 space-y-5">
                <div className="flex items-start gap-3 rounded-xl border border-[#FF4500]/35 bg-[#FF4500]/10 p-4">
                  <CheckCircle2 className="w-5 h-5 text-[#FF4500] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Your 3-Day Trial Details Are Ready
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#D4D4D8]">
                      Tap below to send your pre-filled pass request directly to Shree Ram Gym&apos;s
                      front desk on WhatsApp ({GYM_INFO.phoneDisplay}) for floor check-in.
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
                    <dd className="text-[#FF4500] text-right">{slot}</dd>
                  </div>
                </dl>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <motion.a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileTap={{scale: 0.97}}
                    data-cursor="SEND"
                    className="btn-kinetic flex-1 inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-full bg-[#FF4500] hover:bg-[#E63E00] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <span>Confirm via WhatsApp</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </motion.a>
                  <motion.button
                    type="button"
                    whileTap={{scale: 0.97}}
                    onClick={() => setSubmitted(false)}
                    data-cursor="EDIT"
                    className="gloss-interactive min-h-[46px] px-5 py-2.5 rounded-full border border-white/20 hover:border-white text-xs font-semibold text-[#D4D4D8] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Edit Details
                  </motion.button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="pt-6 space-y-5">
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
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#0A0A0C] border border-white/12 focus:border-[#FF4500] text-sm text-white placeholder:text-[#71717A] outline-none transition-colors"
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
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#0A0A0C] border border-white/12 focus:border-[#FF4500] font-mono-tabular text-sm text-white placeholder:text-[#71717A] outline-none transition-colors"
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
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0A0A0C] border border-white/12 focus:border-[#FF4500] text-sm text-white outline-none transition-colors"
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
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0A0A0C] border border-white/12 focus:border-[#FF4500] text-sm text-white outline-none transition-colors"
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
                  <p role="alert" className="text-xs font-medium text-[#FF4500]">
                    {error}
                  </p>
                )}

                <div className="pt-2 space-y-3">
                  <motion.button
                    type="submit"
                    whileTap={{scale: 0.97}}
                    data-cursor="BOOK"
                    className="btn-kinetic w-full min-h-[48px] rounded-full bg-[#FF4500] hover:bg-[#E63E00] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Generate My 3-Day Pass
                  </motion.button>

                  <a
                    href={buildWhatsAppUrl(
                      'Hi Shree Ram Gym and Fitness, I would like to book my 3-Day Free Trial near Sai Green City, Chandkhuri.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="CHAT"
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-mono-tabular text-[#A1A1AA] hover:text-white transition-colors"
                  >
                    <span>Or message {GYM_INFO.phoneDisplay} directly on WhatsApp</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
