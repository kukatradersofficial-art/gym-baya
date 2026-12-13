import React, {memo, useEffect, useMemo, useRef, useState} from 'react';
import {motion} from 'motion/react';
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  Link2,
  Loader2,
  ShieldCheck,
  Star,
  Upload,
  X,
} from 'lucide-react';
import {GYM_INFO, buildWhatsAppUrl} from '../data/gymData';
import {
  CinematicConfettiBurst,
  ParallaxLayer,
  ScrollCinemaStage,
  ScrollFadeUp,
  type ConfettiBurstOrigin,
} from './CinematicEffects';
import {Magnetic} from './Magnetic';

export const GoogleReviewRewardPanel = memo(function GoogleReviewRewardPanel() {
  const [hasOpenedMaps, setHasOpenedMaps] = useState(false);
  const [reviewerName, setReviewerName] = useState('');
  const [starRating, setStarRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewLink, setReviewLink] = useState('');
  const [screenshotFileName, setScreenshotFileName] = useState('');
  const [screenshotPreviewUrl, setScreenshotPreviewUrl] = useState('');
  const [screenshotBase64, setScreenshotBase64] = useState('');
  const [screenshotMimeType, setScreenshotMimeType] = useState('');
  const [verificationStatus, setVerificationStatus] = useState<
    'idle' | 'verifying' | 'verified' | 'rejected'
  >('idle');
  const [verifiedScreenshotId, setVerifiedScreenshotId] = useState('');
  const [verificationMessage, setVerificationMessage] = useState('');
  const [confirmedLiveReview, setConfirmedLiveReview] = useState(false);
  const [formError, setFormError] = useState('');
  const [rewardClaimed, setRewardClaimed] = useState(false);
  const [confettiBursts, setConfettiBursts] = useState<ConfettiBurstOrigin[]>([]);
  const claimTimerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const verifyAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      if (claimTimerRef.current !== null) {
        window.clearTimeout(claimTimerRef.current);
      }
      if (screenshotPreviewUrl) {
        URL.revokeObjectURL(screenshotPreviewUrl);
      }
    };
  }, [screenshotPreviewUrl]);

  const resetVerification = () => {
    if (verifyAbortRef.current) {
      verifyAbortRef.current.abort();
      verifyAbortRef.current = null;
    }
    setVerificationStatus('idle');
    setVerifiedScreenshotId('');
    setVerificationMessage('');
  };

  const handleScreenshotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setFormError('');
    if (!file) return;

    const allowedTypes = new Set([
      'image/png',
      'image/jpeg',
      'image/jpg',
      'image/webp',
      'image/heic',
      'image/heif',
    ]);
    const normalizedType = file.type.toLowerCase();

    if (
      (!allowedTypes.has(normalizedType) && !normalizedType.startsWith('image/')) ||
      file.size < 2048 ||
      file.size > 6 * 1024 * 1024
    ) {
      setFormError(
        'Please select a valid screenshot image (PNG, JPG, WEBP, or HEIC between 2 KB and 6 MB).'
      );
      return;
    }

    resetVerification();
    if (screenshotPreviewUrl) {
      URL.revokeObjectURL(screenshotPreviewUrl);
    }

    const previewUrl = URL.createObjectURL(file);
    setScreenshotFileName(file.name);
    setScreenshotPreviewUrl(previewUrl);
    setScreenshotMimeType(normalizedType || 'image/png');
    setScreenshotBase64('');

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64Part = result.includes(',') ? result.split(',')[1] ?? '' : result;
      setScreenshotBase64(base64Part);
    };
    reader.onerror = () => {
      setFormError('Could not read the selected image file. Please try another screenshot.');
    };
    reader.readAsDataURL(file);
  };

  const handleClearScreenshot = () => {
    resetVerification();
    if (screenshotPreviewUrl) {
      URL.revokeObjectURL(screenshotPreviewUrl);
    }
    setScreenshotFileName('');
    setScreenshotPreviewUrl('');
    setScreenshotBase64('');
    setScreenshotMimeType('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const reviewValidation = useMemo(() => {
    const cleanText = reviewText.trim();
    const cleanName = reviewerName.trim();
    const cleanLink = reviewLink.trim();

    const rawLines = cleanText
      .split(/\n+/)
      .map((l) => l.trim())
      .filter((l) => l.length >= 8 && /[a-zA-Z]{3,}/.test(l));

    const uniqueLines = new Set(rawLines.map((l) => l.toLowerCase()));
    const words = cleanText
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => /[a-zA-Z]{2,}/.test(w));
    const uniqueWords = new Set(words);
    const hasSpamRepeat = /(.)\1{5,}/.test(cleanText);
    const sentencesCount = cleanText
      .split(/[.!?]+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 10 && /[a-zA-Z]{3,}/.test(s)).length;

    const hasTwoLines =
      !hasSpamRepeat &&
      uniqueWords.size >= 8 &&
      cleanText.length >= 55 &&
      (uniqueLines.size >= 2 || sentencesCount >= 2 || (words.length >= 14 && cleanText.length >= 85));

    const hasFiveStars = starRating === 5;
    const hasName = cleanName.length >= 2 && /[a-zA-Z]{2,}/.test(cleanName);

    const hasValidMapsLink =
      cleanLink.length > 0 &&
      /^https?:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|www\.google\.com\/maps|google\.com\/maps|maps\.google\.com|g\.co\/kgs)\/.+/i.test(
        cleanLink
      );
    const hasScreenshot = Boolean(screenshotFileName && screenshotBase64);
    const isScreenshotVerified =
      verificationStatus === 'verified' && Boolean(verifiedScreenshotId);

    const canSubmit =
      hasOpenedMaps &&
      hasFiveStars &&
      hasTwoLines &&
      hasName &&
      isScreenshotVerified &&
      confirmedLiveReview;

    let missingReason = '';
    if (!hasOpenedMaps) {
      missingReason = 'Step 1 required: Open Google Maps first to post your live 5★ review.';
    } else if (!hasName) {
      missingReason = 'Enter your exact Google Profile Name as shown on your review.';
    } else if (!hasFiveStars) {
      missingReason = 'Only 5 ★ Google Maps reviews qualify for the Up to 5% Off reward.';
    } else if (!hasTwoLines) {
      missingReason =
        'Write at least 2 genuine lines (min. 8 distinct words) matching your posted Google review.';
    } else if (!hasScreenshot) {
      missingReason = 'Upload a clear screenshot of your posted 5★ Google Maps review.';
    } else if (verificationStatus === 'verifying') {
      missingReason = 'Checking your Google Maps review screenshot...';
    } else if (!isScreenshotVerified) {
      missingReason =
        'Click "Verify Screenshot Now" to validate your Google Maps review screenshot.';
    } else if (!confirmedLiveReview) {
      missingReason =
        'Confirm that your review is published live and ready for Coach Jeeva verification.';
    }

    return {
      hasOpenedMaps,
      hasFiveStars,
      hasTwoLines,
      hasName,
      hasScreenshot,
      hasValidMapsLink,
      isScreenshotVerified,
      confirmedLiveReview,
      canSubmit,
      missingReason,
      estimatedLines: Math.max(
        uniqueLines.size,
        !hasSpamRepeat && cleanText.length >= 25
          ? Math.max(1, Math.min(2, Math.floor(cleanText.length / 45)))
          : 0
      ),
    };
  }, [
    confirmedLiveReview,
    hasOpenedMaps,
    reviewLink,
    reviewText,
    reviewerName,
    screenshotBase64,
    screenshotFileName,
    starRating,
    verificationStatus,
    verifiedScreenshotId,
  ]);

  const handleVerifyScreenshot = async () => {
    setFormError('');

    if (!hasOpenedMaps) {
      setFormError('Step 1 required: Open Google Maps first to post your live 5★ review.');
      return;
    }
    if (!reviewValidation.hasName) {
      setFormError('Enter your exact Google Profile Name before verifying your screenshot.');
      return;
    }
    if (!reviewValidation.hasFiveStars) {
      setFormError('Only 5 ★ Google Maps reviews qualify for the Up to 5% Off reward.');
      return;
    }
    if (!reviewValidation.hasTwoLines) {
      setFormError(
        'Paste your full 2+ line Google review text above before verifying your screenshot.'
      );
      return;
    }
    if (!screenshotBase64 || !screenshotMimeType) {
      setFormError('Upload your Google Maps review screenshot first.');
      return;
    }

    if (verifyAbortRef.current) {
      verifyAbortRef.current.abort();
    }
    const controller = new AbortController();
    verifyAbortRef.current = controller;

    setVerificationStatus('verifying');
    setVerifiedScreenshotId('');
    setVerificationMessage('Inspecting Google Maps review screenshot...');

    try {
      const response = await fetch('/api/verify-review-screenshot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          imageBase64: screenshotBase64,
          mimeType: screenshotMimeType,
          expectedName: reviewerName.trim(),
          expectedReviewText: reviewText.trim(),
        }),
      });

      const rawText = await response.text();
      let payload: {
        verified?: boolean;
        verificationId?: string;
        reason?: string;
        error?: string;
      } = {};
      try {
        payload = rawText ? (JSON.parse(rawText) as typeof payload) : {};
      } catch {
        payload = {
          error: 'Could not verify screenshot right now. Please try again.',
        };
      }

      if (!response.ok || payload.error) {
        setVerificationStatus('rejected');
        setVerifiedScreenshotId('');
        setVerificationMessage(
          payload.error || 'Could not verify screenshot right now. Please try again.'
        );
        return;
      }

      if (payload.verified && payload.verificationId) {
        setVerificationStatus('verified');
        setVerifiedScreenshotId(payload.verificationId);
        setVerificationMessage(
          `Verified real 5★ Google Maps review screenshot (${payload.verificationId}).`
        );
        return;
      }

      setVerificationStatus('rejected');
      setVerifiedScreenshotId('');
      setVerificationMessage(
        payload.reason ||
          'Screenshot could not be verified as your live 5★ Google Maps review for MAX FITNESS HIRIYUR.'
      );
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setVerificationStatus('rejected');
      setVerifiedScreenshotId('');
      setVerificationMessage(
        'Network error while verifying screenshot. Please check your connection and try again.'
      );
    }
  };

  const discountWhatsappUrl = useMemo(() => {
    const cleanName = reviewerName.trim() || 'Member';
    const cleanLink = reviewLink.trim();
    const lines = [
      'Hi MAX FITNESS HIRIYUR (Coach Jeeva), I have posted a verified 5★ Google Maps Review (2+ lines) for Up to 5% Off:',
      `• Verification Receipt: ${verifiedScreenshotId || 'PENDING'}`,
      `• Google Profile Name: ${cleanName}`,
      `• Star Rating: ${starRating} ★`,
      `• Published Review: "${reviewText.trim()}"`,
      cleanLink ? `• Google Maps Review Link: ${cleanLink}` : null,
      screenshotFileName
        ? `• Screenshot File Verified: ${screenshotFileName} (sending image in this chat too)`
        : null,
      '---',
      'COACH VERIFICATION: Please confirm this 5★ (2+ line) review appears live on MAX FITNESS HIRIYUR Google Maps before applying up to 5% off.',
    ].filter(Boolean);
    return buildWhatsAppUrl(lines.join('\n'));
  }, [
    reviewLink,
    reviewText,
    reviewerName,
    screenshotFileName,
    starRating,
    verifiedScreenshotId,
  ]);

  const handleClaimDiscount = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!reviewValidation.canSubmit) {
      e.preventDefault();
      setFormError(reviewValidation.missingReason);
      return;
    }

    setFormError('');
    const rect = e.currentTarget.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height / 2;

    setRewardClaimed(true);
    if (claimTimerRef.current !== null) {
      window.clearTimeout(claimTimerRef.current);
    }
    claimTimerRef.current = window.setTimeout(() => setRewardClaimed(false), 4500);

    if (
      typeof window !== 'undefined' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      const id = Date.now() + Math.random();
      setConfettiBursts((prev) => [...prev.slice(-2), {id, x: originX, y: originY}]);
      window.setTimeout(() => {
        setConfettiBursts((prev) => prev.filter((item) => item.id !== id));
      }, 1900);
    }
  };

  return (
    <>
      <ScrollCinemaStage className="mt-14 pt-12 border-t border-white/[0.08]">
        <ScrollFadeUp delay={0.08} yOffset={38}>
          <div id="google-review-reward" className="scroll-mt-24">
            <div className="liquid-glass rounded-2xl border border-[#FACC15]/40 p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start overflow-hidden">
              {/* Left Info & Verified Steps (5 cols) */}
              <ParallaxLayer offset={58} surfX={18} className="lg:col-span-5">
                <div className="space-y-5">
                  <div className="inline-flex items-center gap-2 font-mono-tabular text-xs font-semibold text-[#FACC15]">
                    <Award className="w-4 h-4" />
                    <span>VERIFIED GOOGLE MAPS REWARD</span>
                  </div>

                  <h3 className="font-display text-2xl sm:text-4xl font-bold tracking-tight leading-[1.08] text-white">
                    Give a Real 5★ Review (2+ Lines) &amp; Get{' '}
                    <span className="text-[#E50914]">Up to 5% Off.</span>
                  </h3>

                  <p className="text-sm leading-relaxed text-[#A1A1AA]">
                    Discount unlocks only after you publish a real 5-star review (minimum 2 lines) on{' '}
                    <span className="text-[#E50914] font-semibold">MAX</span>{' '}
                    <span className="text-white font-semibold">FITNESS</span> HIRIYUR&apos;s Google Maps profile and upload a screenshot that passes
                    automated Google Maps verification.
                  </p>

                  <div className="space-y-3 pt-2">
                    <div className="flex items-start gap-2.5 text-xs sm:text-sm text-[#D4D4D8]">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          reviewValidation.hasOpenedMaps ? 'text-[#22C55E]' : 'text-[#71717A]'
                        }`}
                      />
                      <span>
                        1. Open Google Maps &amp; publish your 5★ review (at least 2 lines)
                      </span>
                    </div>
                    <div className="flex items-start gap-2.5 text-xs sm:text-sm text-[#D4D4D8]">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          reviewValidation.hasTwoLines && reviewValidation.hasName
                            ? 'text-[#22C55E]'
                            : 'text-[#71717A]'
                        }`}
                      />
                      <span>
                        2. Enter your exact Google name &amp; published review ({reviewValidation.estimatedLines}/2
                        lines verified)
                      </span>
                    </div>
                    <div className="flex items-start gap-2.5 text-xs sm:text-sm text-[#D4D4D8]">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          reviewValidation.isScreenshotVerified && reviewValidation.confirmedLiveReview
                            ? 'text-[#22C55E]'
                            : 'text-[#71717A]'
                        }`}
                      />
                      <span>
                        3. Upload &amp; verify your Google Maps review screenshot to unlock WhatsApp
                        claim
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 pt-1">
                    <motion.a
                      href={GYM_INFO.googleMapsShareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="REVIEW"
                      onClick={() => {
                        setHasOpenedMaps(true);
                        setFormError('');
                      }}
                      whileHover={{scale: 1.02}}
                      whileTap={{scale: 0.96}}
                      className={`btn-kinetic inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-full border text-xs sm:text-sm font-semibold transition-colors ${
                        hasOpenedMaps
                          ? 'border-[#22C55E]/60 bg-[#22C55E]/10 text-white'
                          : 'border-[#E50914]/75 bg-[#E50914] hover:bg-[#B80710] hover:shadow-[0_12px_28px_-8px_rgba(229,9,20,0.65)] text-white'
                      }`}
                    >
                      <span>
                        {hasOpenedMaps
                          ? 'Step 1 Done · Google Maps Opened ✓'
                          : 'Step 1: Open Google Maps & Post 5★ Review'}
                      </span>
                      <ExternalLink className="w-4 h-4 shrink-0" />
                    </motion.a>
                    {!hasOpenedMaps && (
                      <p className="font-mono-tabular text-[11px] text-[#A1A1AA]">
                        Required first step — verification stays locked until you open Google Maps.
                      </p>
                    )}
                  </div>
                </div>
              </ParallaxLayer>

              {/* Right Interactive Verification & Proof Submission Form (7 cols) */}
              <ParallaxLayer offset={-56} surfX={-18} className="lg:col-span-7">
                <div className="rounded-2xl border border-white/[0.1] bg-[#0A0A0C]/85 p-5 sm:p-7 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="reward-google-name"
                        className="block font-mono-tabular text-xs text-[#A1A1AA] mb-2"
                      >
                        Exact Google Profile Name
                      </label>
                      <input
                        id="reward-google-name"
                        type="text"
                        value={reviewerName}
                        onChange={(e) => {
                          setReviewerName(e.target.value);
                          resetVerification();
                          setFormError('');
                        }}
                        placeholder="e.g., Naveen S"
                        className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#121215] border border-white/12 focus:border-[#E50914] text-sm text-white placeholder:text-[#71717A] outline-none transition-colors"
                      />
                    </div>

                    <div>
                      <span className="block font-mono-tabular text-xs text-[#A1A1AA] mb-2">
                        Rating Given on Google
                      </span>
                      <div className="flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg bg-[#121215] border border-white/12">
                        {[1, 2, 3, 4, 5].map((starVal) => (
                          <button
                            key={starVal}
                            type="button"
                            onClick={() => {
                              setStarRating(starVal);
                              resetVerification();
                              setFormError('');
                            }}
                            aria-label={`Select ${starVal} stars`}
                            className="p-1 cursor-pointer transition-transform duration-150 hover:scale-110 active:scale-90"
                          >
                            <Star
                              className={`w-5 h-5 transition-colors duration-200 ${
                                starVal <= starRating
                                  ? 'fill-[#FACC15] text-[#FACC15]'
                                  : 'text-white/25'
                              }`}
                            />
                          </button>
                        ))}
                        <span className="ml-auto font-mono-tabular text-xs font-semibold text-white whitespace-nowrap">
                          {starRating}.0 ★
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <label
                        htmlFor="reward-review-text"
                        className="font-mono-tabular text-xs text-[#A1A1AA]"
                      >
                        Paste Your Posted 2+ Line Review
                      </label>
                      <span
                        className={`font-mono-tabular text-[11px] font-medium whitespace-nowrap ${
                          reviewValidation.hasTwoLines ? 'text-[#22C55E]' : 'text-[#E50914]'
                        }`}
                      >
                        {reviewValidation.hasTwoLines
                          ? '2+ Lines Verified ✓'
                          : 'Min. 2 genuine lines required'}
                      </span>
                    </div>
                    <textarea
                      id="reward-review-text"
                      rows={3}
                      value={reviewText}
                      onChange={(e) => {
                        setReviewText(e.target.value);
                        resetVerification();
                        setFormError('');
                      }}
                      placeholder="Paste the exact 2+ line review you posted on Google Maps..."
                      className="w-full px-4 py-3 rounded-lg bg-[#121215] border border-white/12 focus:border-[#E50914] text-sm text-white placeholder:text-[#71717A] outline-none transition-colors resize-none"
                    />
                  </div>

                  {/* Mandatory Proof Section: Google Maps Screenshot + Automated Audit */}
                  <div className="rounded-xl border border-white/[0.1] bg-[#121215]/90 p-4 space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono-tabular text-xs font-medium text-white">
                        <ShieldCheck className="w-4 h-4 text-[#E50914]" />
                        <span>Required Proof: Google Maps Review Screenshot</span>
                      </span>
                      <span
                        className={`font-mono-tabular text-[11px] font-medium whitespace-nowrap ${
                          reviewValidation.isScreenshotVerified
                            ? 'text-[#22C55E]'
                            : verificationStatus === 'verifying'
                              ? 'text-[#FBBF24]'
                              : 'text-[#E50914]'
                        }`}
                      >
                        {reviewValidation.isScreenshotVerified
                          ? 'Screenshot Verified ✓'
                          : verificationStatus === 'verifying'
                            ? 'Inspecting...'
                            : 'AI Verification Required'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <input
                          ref={fileInputRef}
                          id="reward-screenshot-upload"
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/heic,image/heif"
                          onChange={handleScreenshotChange}
                          className="sr-only"
                        />
                        {screenshotFileName ? (
                          <div
                            className={`flex items-center gap-2.5 min-h-[44px] px-3 py-1.5 rounded-lg bg-[#0A0A0C] border ${
                              reviewValidation.isScreenshotVerified
                                ? 'border-[#22C55E]/60'
                                : verificationStatus === 'rejected'
                                  ? 'border-[#E50914]/60'
                                  : 'border-white/20'
                            }`}
                          >
                            {screenshotPreviewUrl ? (
                              <img
                                src={screenshotPreviewUrl}
                                alt="Uploaded Google Maps review screenshot preview"
                                className="w-7 h-7 rounded object-cover shrink-0 border border-white/15"
                              />
                            ) : (
                              <ImageIcon className="w-4 h-4 text-[#22C55E] shrink-0" />
                            )}
                            <span className="text-xs text-white truncate flex-1">
                              {screenshotFileName}
                            </span>
                            <button
                              type="button"
                              onClick={handleClearScreenshot}
                              aria-label="Remove screenshot"
                              className="p-1 text-[#A1A1AA] hover:text-white cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <label
                            htmlFor="reward-screenshot-upload"
                            data-cursor="UPLOAD"
                            className="gloss-interactive flex items-center justify-center gap-2 min-h-[44px] px-3.5 py-2 rounded-lg border border-dashed border-white/25 hover:border-[#E50914] bg-[#0A0A0C] text-xs font-medium text-[#D4D4D8] hover:text-white transition-colors cursor-pointer"
                          >
                            <Upload className="w-3.5 h-3.5 text-[#E50914] shrink-0" />
                            <span>Upload Review Screenshot</span>
                          </label>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={handleVerifyScreenshot}
                        disabled={
                          !reviewValidation.hasScreenshot ||
                          !reviewValidation.hasOpenedMaps ||
                          !reviewValidation.hasName ||
                          !reviewValidation.hasFiveStars ||
                          !reviewValidation.hasTwoLines ||
                          verificationStatus === 'verifying'
                        }
                        className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                          reviewValidation.isScreenshotVerified
                            ? 'bg-[#22C55E]/15 border border-[#22C55E]/60 text-[#22C55E] cursor-default'
                            : reviewValidation.hasScreenshot &&
                                reviewValidation.hasOpenedMaps &&
                                reviewValidation.hasName &&
                                reviewValidation.hasFiveStars &&
                                reviewValidation.hasTwoLines &&
                                verificationStatus !== 'verifying'
                              ? 'bg-[#E50914] hover:bg-[#B80710] hover:shadow-[0_10px_24px_-8px_rgba(229,9,20,0.65)] text-white cursor-pointer'
                              : 'bg-white/[0.06] border border-white/10 text-[#71717A] cursor-not-allowed'
                        }`}
                      >
                        {verificationStatus === 'verifying' ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                            <span>Checking Screenshot...</span>
                          </>
                        ) : reviewValidation.isScreenshotVerified ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>Verified · {verifiedScreenshotId}</span>
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                            <span>Verify Screenshot Now</span>
                          </>
                        )}
                      </button>
                    </div>

                    {verificationMessage && (
                      <div
                        role={verificationStatus === 'rejected' ? 'alert' : 'status'}
                        className={`flex items-start gap-2 rounded-lg px-3 py-2.5 text-xs leading-relaxed border ${
                          verificationStatus === 'verified'
                            ? 'bg-[#22C55E]/10 border-[#22C55E]/40 text-[#86EFAC]'
                            : verificationStatus === 'verifying'
                              ? 'bg-white/[0.04] border-white/15 text-[#D4D4D8]'
                              : 'bg-[#E50914]/10 border-[#E50914]/45 text-[#FCA5A5]'
                        }`}
                      >
                        {verificationStatus === 'verified' ? (
                          <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0 mt-0.5" />
                        ) : verificationStatus === 'verifying' ? (
                          <Loader2 className="w-4 h-4 text-[#E50914] animate-spin shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-[#E50914] shrink-0 mt-0.5" />
                        )}
                        <span>{verificationMessage}</span>
                      </div>
                    )}

                    <div className="relative">
                      <Link2 className="w-3.5 h-3.5 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="reward-review-link"
                        type="url"
                        value={reviewLink}
                        onChange={(e) => {
                          setReviewLink(e.target.value);
                          setFormError('');
                        }}
                        placeholder="Optional: Paste your Google Maps review share link"
                        aria-label="Optional Google Maps review share link"
                        className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/12 focus:border-[#E50914] text-xs text-white placeholder:text-[#71717A] outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <label className="flex items-start gap-2.5 text-xs text-[#D4D4D8] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={confirmedLiveReview}
                      onChange={(e) => {
                        setConfirmedLiveReview(e.target.checked);
                        setFormError('');
                      }}
                      className="mt-0.5 h-4 w-4 rounded accent-[#E50914] cursor-pointer shrink-0"
                    />
                    <span className="leading-relaxed">
                      I posted this 5★ review live on Google Maps and will attach the screenshot in
                      WhatsApp. I understand Coach Jeeva checks Google Maps live before applying up to
                      5% off.
                    </span>
                  </label>

                  {formError && (
                    <p role="alert" className="font-mono-tabular text-xs font-medium text-[#E50914]">
                      {formError}
                    </p>
                  )}

                  <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/[0.08]">
                    <div className="min-w-0">
                      {reviewValidation.canSubmit ? (
                        <div className="space-y-1">
                          <span className="inline-block font-mono-tabular text-xs font-semibold text-[#22C55E]">
                            READY FOR VERIFICATION ✓
                          </span>
                          <p className="font-mono-tabular text-[11px] text-[#A1A1AA]">
                            Coach Jeeva applies up to 5% off after checking Google Maps.
                          </p>
                        </div>
                      ) : (
                        <p className="font-mono-tabular text-xs text-[#A1A1AA]">
                          {reviewValidation.missingReason}
                        </p>
                      )}
                    </div>

                    <Magnetic className="shrink-0">
                      <a
                        href={discountWhatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={handleClaimDiscount}
                        data-cursor={reviewValidation.canSubmit ? 'VERIFY' : 'LOCKED'}
                        aria-disabled={!reviewValidation.canSubmit}
                        className={`btn-kinetic inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                          reviewValidation.canSubmit
                            ? 'bg-[#E50914] hover:bg-[#B80710] hover:scale-[1.02] active:scale-[0.97] hover:shadow-[0_12px_28px_-8px_rgba(229,9,20,0.65)] text-white cursor-pointer'
                            : 'bg-white/[0.06] border border-white/10 text-[#71717A] cursor-not-allowed'
                        }`}
                      >
                        <span>
                          {rewardClaimed
                            ? 'Proof Sent · Coach Verifying'
                            : 'Submit Proof on WhatsApp'}
                        </span>
                        <ArrowUpRight className="w-4 h-4 shrink-0" />
                      </a>
                    </Magnetic>
                  </div>
                </div>
              </ParallaxLayer>
            </div>
          </div>
        </ScrollFadeUp>
      </ScrollCinemaStage>

      <CinematicConfettiBurst bursts={confettiBursts} />
    </>
  );
});
