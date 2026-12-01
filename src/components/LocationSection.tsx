import {Component, type ReactNode, useCallback, useEffect, useState} from 'react';
import {motion} from 'motion/react';
import {
  APIProvider,
  APILoadingStatus,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {Check, Copy, ExternalLink, MapPin, Phone} from 'lucide-react';
import {ASSETS, GYM_INFO, WEEKLY_SCHEDULE, type LiveGymStatus} from '../data/gymData';
import {
  AnimatedHeading,
  ArchitecturalRule,
  ClipRevealFrame,
  ParallaxLayer,
  RevealLine,
  useIntersectionObserver,
} from './CinematicEffects';
import {ResilientImage} from './ResilientImage';

interface LocationSectionProps {
  liveStatus: LiveGymStatus;
}

const RAW_GOOGLE_MAPS_API_KEY =
  import.meta.env.VITE_GOOGLE_MAPS_API_KEY ||
  (typeof process !== 'undefined' ? process.env.GOOGLE_MAPS_API_KEY : '') ||
  '';

const GOOGLE_MAPS_API_KEY =
  RAW_GOOGLE_MAPS_API_KEY && !RAW_GOOGLE_MAPS_API_KEY.startsWith('MY_')
    ? RAW_GOOGLE_MAPS_API_KEY
    : '';

class MapErrorBoundary extends Component<
  {fallback: ReactNode; children: ReactNode},
  {hasError: boolean}
> {
  state = {hasError: false};

  static getDerivedStateFromError() {
    return {hasError: true};
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface LatLngLiteral {
  lat: number;
  lng: number;
}

const CHANDKHURI_VIEWPORT: LatLngLiteral = {
  lat: 21.2367,
  lng: 81.7511,
};

interface ResolvedPlaceState {
  position: LatLngLiteral;
  title: string;
  address: string;
  resolvedViaPlaces: boolean;
}

function GymMapInner() {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const loadingStatus = useApiLoadingStatus();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);
  const [placeState, setPlaceState] = useState<ResolvedPlaceState>({
    position: CHANDKHURI_VIEWPORT,
    title: GYM_INFO.fullBrandName,
    address: GYM_INFO.addressFull,
    resolvedViaPlaces: false,
  });

  useEffect(() => {
    if (!placesLib?.Place?.searchByText || !map) return;

    let cancelled = false;

    const locateGym = async () => {
      try {
        const response = await placesLib.Place.searchByText({
          textQuery: 'Shree Ram Gym and Fitness Chandkhuri Jugesar Chhattisgarh 492101',
          fields: ['displayName', 'location', 'formattedAddress'],
          region: 'IN',
        });

        if (cancelled) return;

        const firstPlace = response.places?.[0];
        const loc = firstPlace?.location;
        if (loc) {
          const nextPos = {lat: loc.lat(), lng: loc.lng()};
          setPlaceState({
            position: nextPos,
            title: firstPlace.displayName || GYM_INFO.fullBrandName,
            address: firstPlace.formattedAddress || GYM_INFO.addressFull,
            resolvedViaPlaces: true,
          });
          map.panTo(nextPos);
          map.setZoom(16);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        if (
          message.includes('RESOURCE_EXHAUSTED') ||
          message.includes('OVER_QUERY_LIMIT') ||
          message.includes('Quota') ||
          message.includes('429')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
      }
    };

    locateGym();
    return () => {
      cancelled = true;
    };
  }, [placesLib, map]);

  if (
    loadingStatus === APILoadingStatus.FAILED ||
    loadingStatus === APILoadingStatus.AUTH_FAILURE
  ) {
    return null;
  }

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={placeState.position}
        title={placeState.title}
        onClick={() => setInfoOpen((prev) => !prev)}
      >
        <Pin
          background="#FF4500"
          borderColor="#FFFFFF"
          glyphColor="#FFFFFF"
          scale={1.15}
        />
      </AdvancedMarker>

      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={260}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 text-[#0A0A0C]">
            <p className="font-display text-sm font-bold tracking-tight uppercase">
              {GYM_INFO.fullBrandName}
            </p>
            <p className="mt-1 text-xs leading-snug text-[#3F3F46]">
              {GYM_INFO.addressFull}
            </p>
            <a
              href={GYM_INFO.googleMapsShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#FF4500] hover:underline"
            >
              <span>Open Directions in Google Maps</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function MapSurface() {
  const loadingStatus = useApiLoadingStatus();

  if (
    loadingStatus === APILoadingStatus.FAILED ||
    loadingStatus === APILoadingStatus.AUTH_FAILURE
  ) {
    return (
      <div className="h-full w-full min-h-[420px] flex flex-col items-center justify-center bg-[#121215] p-8 text-center">
        <MapPin className="w-7 h-7 text-[#FF4500] mb-3" strokeWidth={1.6} />
        <p className="font-display text-2xl font-bold text-white">Chandkhuri, Jugesar (CG)</p>
        <p className="mt-2 max-w-sm text-sm text-[#A1A1AA]">{GYM_INFO.addressFull}</p>
        <a
          href={GYM_INFO.googleMapsShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-kinetic mt-6 inline-flex items-center gap-2 min-h-[42px] px-5 py-2.5 rounded-full bg-[#FF4500] hover:bg-[#E63E00] text-xs font-semibold text-white transition-colors"
        >
          <span>Open in Google Maps</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    );
  }

  return (
    <GoogleMap
      defaultCenter={CHANDKHURI_VIEWPORT}
      defaultZoom={15}
      mapId="DEMO_MAP_ID"
      colorScheme="DARK"
      gestureHandling="cooperative"
      streetViewControl={false}
      mapTypeControl={false}
      fullscreenControl={true}
      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      style={{width: '100%', height: '100%'}}
    >
      <GymMapInner />
    </GoogleMap>
  );
}

export function LocationSection({liveStatus}: LocationSectionProps) {
  const [copied, setCopied] = useState(false);
  const {ref: scheduleRef, isInView: scheduleInView} = useIntersectionObserver<HTMLDListElement>({
    threshold: 0.08,
    once: true,
  });

  const handleCopyAddress = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(GYM_INFO.addressFull);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = GYM_INFO.addressFull;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  }, []);

  return (
    <section
      id="location"
      className="relative bg-[#0A0A0C] py-16 md:py-24 border-b border-white/[0.08] overflow-hidden"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        {/* Heading powered by IntersectionObserver + Framer Motion */}
        <AnimatedHeading className="max-w-2xl">
          <p className="font-mono-tabular text-xs font-medium tracking-[0.14em] text-[#A1A1AA]">
            <span className="text-[#FF4500]">05.</span> Location &amp; Operating Hours
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.06] text-white [text-wrap:balance]">
            <RevealLine>Find us in</RevealLine>
            <RevealLine delay={0.08} className="text-[#A1A1AA]">
              Chandkhuri, Chhattisgarh.
            </RevealLine>
          </h2>
        </AnimatedHeading>

        <ArchitecturalRule className="mt-8" />

        {/* Vertical Scroll-Parallax Split Layout */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Club Info & IST Timetable (5 Columns — Upward Vertical Parallax) */}
          <ParallaxLayer offset={22} className="lg:col-span-5">
            <div className="gloss-surface h-full flex flex-col justify-between rounded-2xl border border-white/[0.1] p-6 sm:p-7">
              <div>
                {/* Address */}
                <div className="pb-5 border-b border-white/[0.08]">
                  <p className="font-mono-tabular text-xs text-[#A1A1AA]">Club Address</p>
                  <address className="mt-2.5 not-italic text-base leading-relaxed text-white">
                    {GYM_INFO.addressShort}
                    <br />
                    <span className="text-[#A1A1AA]">{GYM_INFO.addressCity}</span>
                  </address>

                  {/* Glossy Tactile Utility Actions */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <motion.button
                      type="button"
                      data-cursor="COPY"
                      whileTap={{scale: 0.95}}
                      onClick={handleCopyAddress}
                      className="gloss-interactive inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-full border border-white/15 hover:border-white/40 bg-[#0A0A0C] text-xs font-medium text-white transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#22C55E]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#A1A1AA]" />
                          <span>Copy Address</span>
                        </>
                      )}
                    </motion.button>

                    <motion.a
                      href={GYM_INFO.telHref}
                      data-cursor="CALL"
                      whileTap={{scale: 0.95}}
                      className="gloss-interactive inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-full border border-white/15 hover:border-white/40 bg-[#0A0A0C] text-xs font-mono-tabular font-medium text-white transition-colors whitespace-nowrap"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#A1A1AA]" />
                      <span>{GYM_INFO.phoneDisplay}</span>
                    </motion.a>

                    <motion.a
                      href={GYM_INFO.googleMapsShareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="MAP"
                      whileTap={{scale: 0.95}}
                      className="btn-kinetic inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-full bg-[#FF4500] hover:bg-[#E63E00] text-xs font-semibold text-white transition-colors whitespace-nowrap"
                    >
                      <span>Directions</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </motion.a>
                  </div>
                </div>

                {/* Monday–Sunday IST Timetable with Staggered Row Entrance */}
                <div id="schedule" className="pt-5 scroll-mt-24">
                  <div className="flex items-baseline justify-between gap-4 mb-3.5">
                    <p className="font-mono-tabular text-xs text-[#A1A1AA]">
                      Operating Hours (IST)
                    </p>
                    <span
                      className={`font-mono-tabular text-xs font-medium ${
                        liveStatus.isOpen ? 'text-[#22C55E]' : 'text-[#A1A1AA]'
                      }`}
                    >
                      {liveStatus.statusText}
                    </span>
                  </div>

                  <dl
                    ref={scheduleRef}
                    className="divide-y divide-white/[0.08] border-t border-b border-white/[0.08]"
                  >
                    {WEEKLY_SCHEDULE.map((row, rIdx) => {
                      const isToday = row.dayOfWeek === liveStatus.todayDayOfWeek;
                      return (
                        <motion.div
                          key={row.day}
                          initial={{opacity: 0, x: -12}}
                          animate={scheduleInView ? {opacity: 1, x: 0} : {opacity: 0, x: -12}}
                          transition={{
                            delay: rIdx * 0.045,
                            duration: 0.42,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className={`px-3 py-2.5 flex items-center justify-between gap-4 text-sm transition-colors hover:bg-white/[0.03] ${
                            isToday ? 'bg-white/[0.05] text-white font-medium' : 'text-[#A1A1AA]'
                          }`}
                        >
                          <dt className="flex items-center gap-2">
                            <span>{row.day}</span>
                            {isToday && (
                              <span className="font-mono-tabular text-[11px] text-[#FF4500]">
                                Today
                              </span>
                            )}
                          </dt>
                          <dd
                            className={`font-mono-tabular text-xs sm:text-sm text-right ${
                              row.isRecoveryDay
                                ? 'text-[#FF4500]'
                                : isToday
                                  ? 'text-white'
                                  : 'text-[#D4D4D8]'
                            }`}
                          >
                            {row.hoursLabel}
                          </dd>
                        </motion.div>
                      );
                    })}
                  </dl>
                </div>
              </div>

              <p className="mt-5 text-xs text-[#71717A] leading-relaxed">
                Sunday is observed as our club-wide Recovery Day for equipment calibration and
                structured rest.
              </p>
            </div>
          </ParallaxLayer>

          {/* Right Interactive Dark Google Map (7 Columns — Opposing Vertical Parallax + Curtain Reveal) */}
          <ParallaxLayer offset={-20} className="lg:col-span-7">
            <ClipRevealFrame className="h-full">
              <div className="gloss-surface h-full flex flex-col rounded-2xl border border-white/[0.1] overflow-hidden">
                <div className="px-5 py-3.5 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3 bg-[#121215]">
                  <span className="font-mono-tabular text-xs text-[#D4D4D8]">
                    Shree Ram Gym · Chandkhuri, Chhattisgarh 492101
                  </span>
                  <a
                    href={GYM_INFO.googleMapsShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="OPEN"
                    className="inline-flex items-center gap-1.5 font-mono-tabular text-xs text-[#FF4500] hover:text-white transition-colors whitespace-nowrap"
                  >
                    <span>Open Full Map</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="relative flex-1 w-full h-[400px] lg:h-full min-h-[400px]">
                  {(() => {
                    const fallbackMapCard = (
                      <div className="h-full w-full min-h-[400px] flex flex-col items-center justify-center bg-[#121215] p-8 text-center">
                        <MapPin className="w-7 h-7 text-[#FF4500] mb-3" strokeWidth={1.6} />
                        <p className="font-display text-2xl font-bold text-white">
                          {GYM_INFO.fullBrandName}
                        </p>
                        <p className="mt-2 max-w-sm text-sm text-[#A1A1AA]">
                          {GYM_INFO.addressFull}
                        </p>
                        <a
                          href={GYM_INFO.googleMapsShareUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-kinetic mt-6 inline-flex items-center gap-2 min-h-[42px] px-5 py-2.5 rounded-full bg-[#FF4500] hover:bg-[#E63E00] text-xs font-semibold text-white transition-colors"
                        >
                          <span>Open Location on Google Maps</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    );

                    if (!GOOGLE_MAPS_API_KEY) {
                      return fallbackMapCard;
                    }

                    return (
                      <MapErrorBoundary fallback={fallbackMapCard}>
                        <APIProvider
                          apiKey={GOOGLE_MAPS_API_KEY}
                          language="en"
                          region="IN"
                          libraries={['places', 'marker']}
                        >
                          <MapSurface />
                        </APIProvider>
                      </MapErrorBoundary>
                    );
                  })()}
                </div>
              </div>
            </ClipRevealFrame>
          </ParallaxLayer>
        </div>

        {/* Official Club Board & Landmark Reference */}
        <ParallaxLayer offset={14} className="mt-8">
          <div className="gloss-surface rounded-2xl border border-white/[0.1] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5 bg-[#08080A] border-b lg:border-b-0 lg:border-r border-white/[0.08] p-3 sm:p-4">
              <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#0A0A0C]">
                <ResilientImage
                  src={ASSETS.shreeRamBanner}
                  alt="Shree Ram Gym official Chandkhuri signboard featuring training tracks, split timings, and phone 9669423777"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-4">
              <div>
                <p className="font-mono-tabular text-xs font-medium tracking-[0.12em] text-[#FF4500]">
                  OFFICIAL CLUB LANDMARK · CHANDKHURI
                </p>
                <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  Opposite Sai Green City, Chandkhuri
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                  Look for the official Shree Ram Gym board along the main road near Sai Green
                  City, Chandkhuri (Jugesar, Chhattisgarh 492101). Open Monday to Saturday with
                  dedicated morning (5:30–10:00 AM) and evening (5:30–9:30 PM) coached sessions.
                </p>
              </div>
              <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center gap-x-6 gap-y-2 font-mono-tabular text-xs text-[#D4D4D8]">
                <span>Prop. Mayank Tiwari</span>
                <span className="text-white/25">·</span>
                <span>Body Building · Weight Training · Fat Loss · Personal Training</span>
              </div>
            </div>
          </div>
        </ParallaxLayer>
      </div>
    </section>
  );
}
