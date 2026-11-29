'use client';

import { useState, useEffect, useId } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import {
  MapPin,
  Satellite,
  Layers,
  SlidersHorizontal,
  Volume2,
  ChevronDown,
} from 'lucide-react';
import { GraticuleFrame } from '@/components/layout/GraticuleFrame';
import { SpecimenSheet } from '@/components/ui/Card';
import { OverviewVideo } from '@/components/how-it-works/OverviewVideo';
import {
  TECHNICAL_DETAILS_SECTION_IDS,
  extractHashId,
  shouldOpenPanelForHash,
} from '@/lib/hash-target';

const OVERVIEW_VIDEO_ID = 'KXagoM8xsFo';
const HOOK_TITLE = 'Radar sees what clouds hide';
const VIDEO_ASPECT = '16 / 9';

const FIVE_STEPS = [
  {
    number: '01',
    icon: MapPin,
    title: 'Choose area & dates',
    description:
      'Open one of ten ready-made cases or select your own area and two dates on the map.',
  },
  {
    number: '02',
    icon: Satellite,
    title: 'Fetch radar data',
    description:
      'Sentinel-1 imagery is fetched via Google Earth Engine, alongside provisional NISAR data where used.',
  },
  {
    number: '03',
    icon: Layers,
    title: 'Compare same geometry',
    description:
      'Two radar images are compared on the same orbit geometry through clouds or at night.',
  },
  {
    number: '04',
    icon: SlidersHorizontal,
    title: 'Detect change & range',
    description:
      'Change is detected in square kilometres with a sensitivity range showing how settings affect the result.',
  },
  {
    number: '05',
    icon: Volume2,
    title: 'Explore & listen',
    description:
      'Review maps, square kilometres, plain-language summaries, and the Chiku voice guide.',
  },
];

const GOOD_TO_KNOW_ITEMS = [
  {
    label: 'Observations, not forecasts',
    text: 'TerraPulse shows satellite observations between past dates and does not give relief or evacuation advice.',
  },
  {
    label: 'Deterministic numbers',
    text: 'All numbers come from deterministic code; the optional AI only writes plain text from those numbers.',
  },
  {
    label: 'Dates & settings matter',
    text: 'Detected areas depend on the chosen observation dates, single-orbit geometry, and empirical threshold settings.',
  },
];

export function HowItWorksClient() {
  const shouldReduceMotion = useReducedMotion();
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);
  const techBtnId = useId();
  const techPanelId = useId();

  // Open Technical details and scroll to target if URL hash points inside it
  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash;
      if (shouldOpenPanelForHash(hash, TECHNICAL_DETAILS_SECTION_IDS)) {
        setShowTechnicalDetails(true);
        const targetId = extractHashId(hash);
        window.requestAnimationFrame(() => {
          window.setTimeout(() => {
            const el = document.getElementById(targetId);
            if (el) {
              el.scrollIntoView({
                behavior: shouldReduceMotion ? 'auto' : 'smooth',
                block: 'start',
              });
            }
          }, 320);
        });
      }
    };

    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, [shouldReduceMotion]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08, delayChildren: 0.05 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 8 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.35, ease: 'easeOut' as const },
    },
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12 sm:py-16">
      <motion.div
        initial={shouldReduceMotion ? 'visible' : 'hidden'}
        animate="visible"
        variants={containerVariants}
        className="mb-8 sm:mb-10"
      >
        <motion.h1
          variants={itemVariants}
          className="text-3xl md:text-4xl font-headline font-semibold text-text-primary"
        >
          {HOOK_TITLE}
        </motion.h1>
      </motion.div>

      {/* Project Overview Video */}
      <section className="mb-14">
        <OverviewVideo
          videoId={OVERVIEW_VIDEO_ID}
          title="TerraPulse project overview video"
          aspectRatio={VIDEO_ASPECT}
        />
      </section>

      {/* Five Compact Step Cards */}
      <section className="mb-12">
        <div className="relative">
          {/* Thin connector line between cards on xl */}
          <div
            aria-hidden="true"
            className="hidden xl:block absolute top-8 left-8 right-8 h-px bg-hairline pointer-events-none"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 relative z-10">
            {FIVE_STEPS.map((step, idx) => {
              const StepIcon = step.icon;
              return (
                <motion.div
                  key={step.number}
                  style={{ perspective: '900px' }}
                  initial={
                    shouldReduceMotion ? undefined : { opacity: 0, y: 12, rotateX: 8 }
                  }
                  whileInView={
                    shouldReduceMotion ? undefined : { opacity: 1, y: 0, rotateX: 0 }
                  }
                  whileHover={
                    shouldReduceMotion ? undefined : { y: -3, rotateX: 2 }
                  }
                  viewport={{ once: true, amount: 0.2 }}
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { duration: 0.28, delay: idx * 0.05, ease: 'easeOut' }
                  }
                >
                  <SpecimenSheet
                    identifier={step.number}
                    className="border border-hairline bg-surface p-4 rounded-[2px] flex flex-col justify-between h-full min-h-[156px]"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <StepIcon className="w-4 h-4 text-teal shrink-0" aria-hidden="true" />
                        <h2 className="font-headline font-semibold text-sm text-text-primary leading-snug">
                          {step.title}
                        </h2>
                      </div>
                      <p className="text-xs text-text-secondary leading-relaxed font-sans">
                        {step.description}
                      </p>
                    </div>
                  </SpecimenSheet>
                </motion.div>
              );
            })}
          </div>
        </div>

        <p className="text-xs text-text-secondary leading-relaxed font-sans mt-4">
          TerraPulse shows observations, not forecasts.
        </p>

        {/* Compact Good to Know Row */}
        <div className="mt-5 border border-hairline bg-surface-2 rounded-[2px] p-4">
          <div className="text-xs font-data uppercase tracking-wider text-teal font-semibold mb-2.5">
            Good to know
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-sans text-text-secondary">
            {GOOD_TO_KNOW_ITEMS.map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="font-semibold text-text-primary">{item.label}</div>
                <p className="leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 mt-6">
          <Link
            href="/explore"
            className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-[2px] bg-accent text-text-on-accent hover:bg-accent-hover transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent min-h-[44px]"
          >
            Open the explorer
          </Link>
          <a
            href="#technical-details"
            onClick={() => setShowTechnicalDetails(true)}
            className="inline-flex items-center justify-center px-3.5 py-2 text-xs font-medium rounded-[2px] bg-transparent text-accent border border-hairline hover:border-accent hover:bg-surface-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent min-h-[44px]"
          >
            Technical details
          </a>
        </div>
      </section>

      {/* Collapsible Technical Details Disclosure */}
      <div className="border-t border-hairline pt-8">
        <button
          id={techBtnId}
          type="button"
          aria-expanded={showTechnicalDetails}
          aria-controls={techPanelId}
          onClick={() => setShowTechnicalDetails((v) => !v)}
          className="min-h-[44px] px-4 py-2 text-sm font-medium border border-hairline bg-surface hover:bg-surface-2 hover:border-accent text-text-primary rounded-[2px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent inline-flex items-center gap-2"
        >
          <span>Technical details for researchers</span>
          <ChevronDown
            className={`w-4 h-4 text-text-secondary transition-transform ${
              showTechnicalDetails ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        <motion.div
          id={techPanelId}
          role="region"
          aria-labelledby={techBtnId}
          aria-hidden={!showTechnicalDetails}
          initial={false}
          animate={{
            height: showTechnicalDetails ? 'auto' : 0,
            opacity: showTechnicalDetails ? 1 : 0,
          }}
          transition={
            shouldReduceMotion ? { duration: 0 } : { duration: 0.25, ease: 'easeOut' }
          }
          style={{
            overflow: 'hidden',
            visibility: showTechnicalDetails ? 'visible' : 'hidden',
          }}
        >
          {/* Technical details anchor & heading */}
          <div className="pt-8 mb-8">
            <h2
              id="technical-details"
              className="text-2xl md:text-3xl font-headline font-semibold text-text-primary scroll-mt-8"
            >
              Technical details
            </h2>
          </div>

          <div className="space-y-12">
        {/* Core Processing Foundation */}
        <section id="radar-fundamentals" className="scroll-mt-8">
          <GraticuleFrame>
            <div className="p-6 md:p-8 bg-surface rounded-[2px]">
            <div className="flex items-center gap-2 mb-3">
              <span className="inline-block w-2 h-2 rounded-none bg-teal" />
              <h2 className="text-xl md:text-2xl font-headline font-semibold text-text-primary">
                Pipeline Foundation & Preprocessing
              </h2>
            </div>
            <p className="text-sm text-text-secondary leading-relaxed max-w-3xl">
              All modes execute a shared sequence of deterministic preprocessing steps before specialized
              analysis. Every calculation operates on physical units without black-box approximations.
              Sentinel-1 observation imagery uses median composites—several radar scenes acquired over a date window combined into a single pixel median to reduce speckle noise and suppress transient radar artifacts.
            </p>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border border-hairline p-4 rounded-[2px] bg-surface-2">
                <h3 className="font-headline font-semibold text-base text-text-primary">
                  1. Automatic dB Scale Detection (<code className="font-data text-xs text-teal">to_db</code>)
                </h3>
                <p className="mt-2 text-xs text-text-secondary leading-relaxed">
                  The pipeline inspects input raster values to detect data scale automatically. If values span roughly{' '}
                  <span className="font-data text-text-primary">-60 to +25 dB</span> with at least 50% negative values,
                  the data is identified as calibrated decibels (dB) and retained directly. If values are strictly non-negative (linear power),
                  they are converted via <span className="font-data text-teal">10 · log₁₀(P)</span>.
                  Nodata and non-finite values (<span className="font-data">NaN, ±Inf</span>) are masked to{' '}
                  <span className="font-data">np.nan</span> and excluded from all statistics.
                </p>
              </div>

              <div className="border border-hairline p-4 rounded-[2px] bg-surface-2">
                <h3 className="font-headline font-semibold text-base text-text-primary">
                  2. Band & Polarization Mapping
                </h3>
                <p className="mt-2 text-xs text-text-secondary leading-relaxed">
                  Sentinel-1 rasters typically provide dual-polarization channels. If the file has 2 bands,{' '}
                  <span className="font-data text-text-primary">Band 1</span> is mapped to co-polarization (VV) and{' '}
                  <span className="font-data text-text-primary">Band 2</span> to cross-polarization (VH).
                  Single-band inputs default to Band 1 (VV). Water mapping relies on VV backscatter; deforestation analysis logs
                  an advisory when only VV is available, as VH offers superior sensitivity to forest canopy volume scattering.
                </p>
              </div>

              <div className="border border-hairline p-4 rounded-[2px] bg-surface-2">
                <h3 className="font-headline font-semibold text-base text-text-primary">
                  3. Windowed Reading & Decimation
                </h3>
                <p className="mt-2 text-xs text-text-secondary leading-relaxed">
                  Using <span className="font-data text-text-primary">rasterio.block_windows</span>, rasters are read in
                  windowed chunks. If total raster pixels exceed{' '}
                  <span className="font-data text-teal">100,000,000</span> (<code className="font-data text-xs">MAX_PIXELS_DECIMATE</code>),
                  a decimated version is read via bilinear resampling to maintain bounded memory consumption.
                </p>
              </div>

              <div className="border border-hairline p-4 rounded-[2px] bg-surface-2">
                <h3 className="font-headline font-semibold text-base text-text-primary">
                  4. Geodesic Pixel Area Calculation
                </h3>
                <p className="mt-2 text-xs text-text-secondary leading-relaxed">
                  For geographic coordinates (<span className="font-data">EPSG:4326</span> in degrees), pixel area is computed
                  using the scene center latitude (<span className="font-data">lat</span>):<br />
                  <span className="font-data text-teal">
                    width = |Δx°| · 111320 · cos(lat)
                  </span><br />
                  <span className="font-data text-teal">
                    height = |Δy°| · 110574
                  </span><br />
                  <span className="font-data text-teal">
                    area_km² = (width · height) / 1,000,000
                  </span><br />
                  Degree units are never treated as meters. For projected CRS, linear unit factors are applied.
                </p>
              </div>
            </div>
          </div>
        </GraticuleFrame>

        {/* Mode 1: Flood Inundation */}
        <GraticuleFrame>
          <div className="p-6 md:p-8 bg-surface rounded-[2px]">
            <div className="flex items-center justify-between border-b border-hairline pb-3 mb-5">
              <div>
                <span className="text-xs font-data uppercase tracking-wider text-teal">Mode: flood</span>
                <h2 className="text-xl md:text-2xl font-headline font-semibold text-text-primary">
                  Flood Inundation Analysis
                </h2>
              </div>
              <span className="text-xs font-data px-2.5 py-1 bg-surface-2 border border-hairline text-rust">
                Hazard Mapping
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div>
                <h3 className="font-headline font-semibold text-base text-text-primary mb-2">
                  The Physical Idea
                </h3>
                <p className="text-text-secondary leading-relaxed text-xs">
                  Calm, open surface water acts as a specular reflector for radar waves. The transmitted microwave pulse reflects
                  away from the satellite antenna rather than scattering back toward it. Consequently, standing water bodies
                  exhibit extremely low backscatter, appearing as distinctly dark regions (typically below -16 dB in VV)
                  in radar imagery.
                </p>

                <h3 className="font-headline font-semibold text-base text-text-primary mt-4 mb-2">
                  Exact Algorithmic Steps
                </h3>
                <ol className="list-decimal list-inside space-y-1.5 text-xs text-text-secondary">
                  <li>Apply a <span className="font-data text-teal">5×5</span> spatial median filter to baseline (A) and post-event (B) images to suppress speckle noise.</li>
                  <li>Generate binary water masks: pixels where backscatter &lt; <span className="font-data text-teal">water_threshold</span>.</li>
                  <li>Filter out isolated noise clusters smaller than <span className="font-data text-teal">20 pixels</span> using 8-connectivity component labeling (<code className="font-data text-xs">scipy.ndimage.label</code>).</li>
                  <li>Compute pixel-wise water transition: Class 1 = Persistent water (1→1), Class 2 = Flooded area (0→1), Class 3 = Receded water (1→0).</li>
                </ol>
              </div>

              <div>
                <h3 className="font-headline font-semibold text-base text-text-primary mb-2">
                  Default Thresholds (from code)
                </h3>
                <div className="border border-hairline rounded-[2px] bg-surface-2 p-3 space-y-1.5 text-xs font-data">
                  <div className="flex justify-between">
                    <span className="text-text-secondary">DEFAULT_WATER_THRESHOLD_VV:</span>
                    <span className="text-teal">-16.0 dB</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">DEFAULT_WATER_THRESHOLD_VH:</span>
                    <span className="text-teal">-22.0 dB</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">DEFAULT_MIN_PIXELS:</span>
                    <span className="text-teal">20 pixels</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Spatial Median Filter:</span>
                    <span className="text-teal">5×5 window</span>
                  </div>
                </div>
                <p className="text-xs font-sans text-text-secondary mt-2">
                  Note: This C-band threshold is not assumed for NISAR L-band; for NISAR no single threshold was justified.
                </p>

                <h3 className="font-headline font-semibold text-base text-text-primary mt-4 mb-2">
                  How Numbers Are Computed
                </h3>
                <ul className="space-y-1.5 text-xs text-text-secondary">
                  <li>
                    <strong className="text-text-primary">Flooded Area:</strong> Count of Class 2 pixels × pixel area in km².
                  </li>
                  <li>
                    <strong className="text-text-primary">Persistent Water:</strong> Count of Class 1 pixels × pixel area in km².
                  </li>
                  <li>
                    <strong className="text-text-primary">Percent Changed:</strong> (Flooded pixels ÷ Total valid pixels) × 100%.
                  </li>
                  <li>
                    <strong className="text-text-primary">Signal strength:</strong> Mean absolute dB change across changed pixels, clipped at 10 dB and scaled to 0–100%. This measures the magnitude of radar backscatter difference; it is not a statistical probability or classification accuracy score.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </GraticuleFrame>

        {/* Mode 2: River Erosion */}
        <GraticuleFrame>
          <div className="p-6 md:p-8 bg-surface rounded-[2px]">
            <div className="flex items-center justify-between border-b border-hairline pb-3 mb-5">
              <div>
                <span className="text-xs font-data uppercase tracking-wider text-teal">Mode: river-erosion</span>
                <h2 className="text-xl md:text-2xl font-headline font-semibold text-text-primary">
                  River Erosion & Accretion Analysis
                </h2>
              </div>
              <span className="text-xs font-data px-2.5 py-1 bg-surface-2 border border-hairline text-teal">
                Channel Dynamics
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div>
                <h3 className="font-headline font-semibold text-base text-text-primary mb-2">
                  The Physical Idea
                </h3>
                <p className="text-text-secondary leading-relaxed text-xs">
                  Active braided and meandering rivers are continuous channels of low-backscatter water. When riverbanks collapse
                  or wash away (erosion), land turns into water immediately adjacent to the existing channel. Conversely, when sandbars
                  (chars) emerge or sediment deposits (accretion), water turns into land along channel margins. Distinguishing bank
                  erosion from distant inland agricultural ponding requires spatial adjacency to the active river corridor.
                </p>

                <h3 className="font-headline font-semibold text-base text-text-primary mt-4 mb-2">
                  Exact Algorithmic Steps
                </h3>
                <ol className="list-decimal list-inside space-y-1.5 text-xs text-text-secondary">
                  <li>Extract water masks for Scene A and Scene B at -16.0 dB (VV) with 20-pixel component cleanup.</li>
                  <li>Identify persistent water (Class 1) defining the permanent river channel.</li>
                  <li>Dilate the persistent channel by <span className="font-data text-teal">river_buffer</span> (5 pixels) using morphological binary dilation (<code className="font-data text-xs">scipy.ndimage.binary_dilation</code>).</li>
                  <li>Label new-water connected components: components intersecting the dilated river are classified as <span className="font-data text-rust">River Bank Erosion</span>; non-intersecting components are classified as Other New Water.</li>
                  <li>Label lost-water connected components: components intersecting the dilated river are classified as <span className="font-data text-teal">River Accretion</span>; non-intersecting components are classified as Other Lost Water.</li>
                </ol>
              </div>

              <div>
                <h3 className="font-headline font-semibold text-base text-text-primary mb-2">
                  Default Thresholds (from code)
                </h3>
                <div className="border border-hairline rounded-[2px] bg-surface-2 p-3 space-y-1.5 text-xs font-data">
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Water Threshold:</span>
                    <span className="text-teal">-16.0 dB (VV) / -22.0 dB (VH)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">DEFAULT_RIVER_BUFFER:</span>
                    <span className="text-teal">5 pixels (dilation)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">DEFAULT_MIN_PIXELS:</span>
                    <span className="text-teal">20 pixels</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Structuring Element:</span>
                    <span className="text-teal">3×3 8-neighborhood</span>
                  </div>
                </div>

                <h3 className="font-headline font-semibold text-base text-text-primary mt-4 mb-2">
                  How Numbers Are Computed
                </h3>
                <ul className="space-y-1.5 text-xs text-text-secondary">
                  <li>
                    <strong className="text-text-primary">Erosion Area:</strong> Count of channel-intersecting new water pixels × pixel area in km².
                  </li>
                  <li>
                    <strong className="text-text-primary">Accretion Area:</strong> Count of channel-intersecting lost water pixels × pixel area in km².
                  </li>
                  <li>
                    <strong className="text-text-primary">Net Land Change:</strong> Accretion Area − Erosion Area (negative indicates net land loss).
                  </li>
                  <li>
                    <strong className="text-text-primary">Annualized Erosion Rate:</strong> Erosion Area ÷ (observation days ÷ 365.25), reported in km²/year when capture dates are supplied.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </GraticuleFrame>

        {/* Mode 3: Deforestation */}
        <GraticuleFrame>
          <div className="p-6 md:p-8 bg-surface rounded-[2px]">
            <div className="flex items-center justify-between border-b border-hairline pb-3 mb-5">
              <div>
                <span className="text-xs font-data uppercase tracking-wider text-teal">Mode: deforestation</span>
                <h2 className="text-xl md:text-2xl font-headline font-semibold text-text-primary">
                  Forest Canopy Loss Analysis
                </h2>
              </div>
              <span className="text-xs font-data px-2.5 py-1 bg-surface-2 border border-hairline text-rust">
                Canopy Depletion
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div>
                <h3 className="font-headline font-semibold text-base text-text-primary mb-2">
                  The Physical Idea
                </h3>
                <p className="text-text-secondary leading-relaxed text-xs">
                  Intact tropical forest canopies create high radar backscatter through multiple volume scattering among
                  leaves, branches, and tree trunks—particularly prominent in cross-polarization (VH). When forest canopy is cleared,
                  logged, or burned, volume scattering is replaced by smooth bare earth or pasture scattering, resulting in a marked
                  reduction in backscatter power (negative ΔdB).
                </p>

                <h3 className="font-headline font-semibold text-base text-text-primary mt-4 mb-2">
                  Exact Algorithmic Steps
                </h3>
                <ol className="list-decimal list-inside space-y-1.5 text-xs text-text-secondary">
                  <li>Apply 5×5 spatial median filtering to baseline and post-clearing rasters.</li>
                  <li>Compute signed difference image: <span className="font-data text-teal">ΔdB = Scene B(dB) − Scene A(dB)</span>.</li>
                  <li>Apply threshold test: flag pixels where <span className="font-data text-teal">ΔdB ≤ -3.0 dB</span> (power halved or more).</li>
                  <li>Remove isolated speckle components smaller than 20 pixels using 8-connectivity component labeling.</li>
                </ol>
              </div>

              <div>
                <h3 className="font-headline font-semibold text-base text-text-primary mb-2">
                  Default Thresholds (from code)
                </h3>
                <div className="border border-hairline rounded-[2px] bg-surface-2 p-3 space-y-1.5 text-xs font-data">
                  <div className="flex justify-between">
                    <span className="text-text-secondary">DEFAULT_LOSS_THRESHOLD_DB:</span>
                    <span className="text-rust">-3.0 dB</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">DEFAULT_MIN_PIXELS:</span>
                    <span className="text-teal">20 pixels</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Recommended Polarization:</span>
                    <span className="text-teal">VH (Cross-polarization)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Median Filter Window:</span>
                    <span className="text-teal">5×5</span>
                  </div>
                </div>

                <h3 className="font-headline font-semibold text-base text-text-primary mt-4 mb-2">
                  How Numbers Are Computed
                </h3>
                <ul className="space-y-1.5 text-xs text-text-secondary">
                  <li>
                    <strong className="text-text-primary">Forest Canopy Loss:</strong> Count of filtered loss pixels × pixel area in km².
                  </li>
                  <li>
                    <strong className="text-text-primary">Affected Area:</strong> Equals the detected canopy loss area.
                  </li>
                  <li>
                    <strong className="text-text-primary">Single-band Advisory:</strong> When run on single-band VV rasters, the pipeline issues a warning indicating that VH cross-polarization is significantly more sensitive to volume scattering.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </GraticuleFrame>

        {/* Mode 4: Surface Water */}
        <GraticuleFrame>
          <div className="p-6 md:p-8 bg-surface rounded-[2px]">
            <div className="flex items-center justify-between border-b border-hairline pb-3 mb-5">
              <div>
                <span className="text-xs font-data uppercase tracking-wider text-teal">Mode: surface-water</span>
                <h2 className="text-xl md:text-2xl font-headline font-semibold text-text-primary">
                  Surface Water Dynamics Analysis
                </h2>
              </div>
              <span className="text-xs font-data px-2.5 py-1 bg-surface-2 border border-hairline text-teal">
                Wetland Hydrology
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div>
                <h3 className="font-headline font-semibold text-base text-text-primary mb-2">
                  The Physical Idea
                </h3>
                <p className="text-text-secondary leading-relaxed text-xs">
                  Wetland ecosystems, haor basins, and seasonal reservoirs undergo cyclic expansion and contraction between dry and
                  monsoon seasons. Water surfaces reflect microwave energy away, contrasting sharply with surrounding saturated soil
                  or emergent vegetation.
                </p>

                <h3 className="font-headline font-semibold text-base text-text-primary mt-4 mb-2">
                  Exact Algorithmic Steps
                </h3>
                <ol className="list-decimal list-inside space-y-1.5 text-xs text-text-secondary">
                  <li>Generate water masks for initial scene (A) and final scene (B) at threshold -16.0 dB (VV) with 20-pixel cleanup.</li>
                  <li>Compute pixel transition classes: Persistent Water (1→1), New Surface Water (0→1), and Lost Surface Water (1→0).</li>
                  <li>Compute net hydrologic balance and total dynamic area.</li>
                </ol>
              </div>

              <div>
                <h3 className="font-headline font-semibold text-base text-text-primary mb-2">
                  Default Thresholds (from code)
                </h3>
                <div className="border border-hairline rounded-[2px] bg-surface-2 p-3 space-y-1.5 text-xs font-data">
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Water Threshold:</span>
                    <span className="text-teal">-16.0 dB (VV) / -22.0 dB (VH)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">DEFAULT_MIN_PIXELS:</span>
                    <span className="text-teal">20 pixels</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Affected Definition:</span>
                    <span className="text-teal">New Water + Lost Water</span>
                  </div>
                </div>

                <h3 className="font-headline font-semibold text-base text-text-primary mt-4 mb-2">
                  How Numbers Are Computed
                </h3>
                <ul className="space-y-1.5 text-xs text-text-secondary">
                  <li>
                    <strong className="text-text-primary">Initial Water (A):</strong> Total water area in scene A (km²).
                  </li>
                  <li>
                    <strong className="text-text-primary">Final Water (B):</strong> Total water area in scene B (km²).
                  </li>
                  <li>
                    <strong className="text-text-primary">Net Delta:</strong> Final Water (B) − Initial Water (A) in km².
                  </li>
                  <li>
                    <strong className="text-text-primary">Delta Percent:</strong> ((Final Water − Initial Water) ÷ Initial Water) × 100%.
                  </li>
                  <li>
                    <strong className="text-text-primary">Affected Area:</strong> Area of new water + area of lost water (total transitional surface).
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </GraticuleFrame>

        {/* Threshold Sensitivity Analysis Section (Trust Layer) */}
        <GraticuleFrame>
          <div className="p-6 md:p-8 bg-surface rounded-[2px]">
            <div className="flex items-center gap-2 mb-3">
              <span className="inline-block w-2 h-2 rounded-none bg-teal" />
              <h2 className="text-xl md:text-2xl font-headline font-semibold text-text-primary">
                Threshold Sensitivity & Uncertainty Analysis (Trust Layer)
              </h2>
            </div>
            <p className="text-sm text-text-secondary leading-relaxed max-w-3xl">
              Satellite radar classifications depend directly on calibrated backscatter cutoff values.
              Rather than presenting a single headline number as an infallible ground truth, Terra Pulse
              systematically perturbs core thresholds to quantify physical uncertainty and algorithmic stability.
            </p>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="border border-hairline p-4 rounded-[2px] bg-surface-2">
                <h3 className="font-headline font-semibold text-base text-text-primary">
                  1. Why Threshold Choice Matters
                </h3>
                <p className="mt-2 text-xs text-text-secondary leading-relaxed">
                  SAR backscatter is a continuous radiometric measurement, not a discrete label. Specular open water
                  reflects radar energy away from the sensor (low dB return), while land, vegetation, and urban structures
                  scatter energy back. However, transitional zones—such as wet soil, mudflats, flooded vegetation, or shallow
                  water edges—lie along a continuous dB gradient. The chosen threshold dictates where the classification boundary falls.
                </p>
              </div>

              <div className="border border-hairline p-4 rounded-[2px] bg-surface-2">
                <h3 className="font-headline font-semibold text-base text-text-primary">
                  2. Physical Meaning of ±1 dB and ±2 dB
                </h3>
                <p className="mt-2 text-xs text-text-secondary leading-relaxed">
                  Decibels are logarithmic: a change of <span className="font-data text-text-primary">1 dB</span> represents
                  a <span className="font-data text-teal">~26% shift</span> in returned microwave power ratio, while{' '}
                  <span className="font-data text-text-primary">2 dB</span> represents a{' '}
                  <span className="font-data text-teal">~58% increase or ~37% drop</span>.
                  Evaluating water thresholds across <span className="font-data text-text-primary">-18 to -14 dB</span> (or canopy loss across{' '}
                  <span className="font-data text-text-primary">-4.0 to -2.0 dB</span>) tests whether detected boundaries reflect
                  deep open water and clear-cut ground or ambiguous transitional terrain.
                </p>
              </div>

              <div className="border border-hairline p-4 rounded-[2px] bg-surface-2">
                <h3 className="font-headline font-semibold text-base text-text-primary">
                  3. Narrow vs. Wide Sensitivity Span
                </h3>
                <p className="mt-2 text-xs text-text-secondary leading-relaxed">
                  A <strong className="text-text-primary">narrow range</strong> indicates a steep radiometric cliff with high contrast
                  between targets, meaning the computed area is highly stable regardless of threshold selection.
                  A <strong className="text-text-primary">wide range</strong> indicates gradual gradients (e.g. extensive shallow water,
                  saturated floodplains, or diffuse tree thinning), alerting the analyst that reported area is sensitive to thresholding
                  and requires regional calibration.
                </p>
              </div>

              <div className="border border-hairline p-4 rounded-[2px] bg-surface-2">
                <h3 className="font-headline font-semibold text-base text-text-primary">
                  4. Sensitivity Classes (Stable, Moderate, High)
                </h3>
                <p className="mt-2 text-xs text-text-secondary leading-relaxed">
                  Based on the span ratio <span className="font-data text-teal">(max − min) / centre</span>, each case is classified into:
                  <br />• <strong className="text-teal font-medium">Stable (&lt;15% span)</strong>: High physical contrast, minimal threshold sensitivity.
                  <br />• <strong className="text-text-primary font-medium">Moderate (15–50% span)</strong>: Noticeable variation across wetland margins.
                  <br />• <strong className="text-rust font-medium">High (&gt;50% span)</strong>: High threshold sensitivity where small threshold adjustments yield large area changes; headline numbers are indicative only.
                </p>
              </div>

              <div className="border border-hairline p-4 rounded-[2px] bg-surface-2 md:col-span-2 lg:col-span-2">
                <h3 className="font-headline font-semibold text-base text-text-primary">
                  5. Independent Comparison Framework
                </h3>
                <p className="mt-2 text-xs text-text-secondary leading-relaxed">
                  To test reliability against external science products, we evaluate spatial overlap (IoU / Jaccard index, Precision, Recall) against independent reference datasets (e.g. Copernicus EMS Rapid Mapping, NASA OPERA DSWx-S1, JRC Global Surface Water).
                  Crucially, <strong className="text-text-primary">agreement with another model or map is not proof of accuracy</strong>—both are models with distinct physical limitations and acquisition windows.
                </p>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-hairline text-xs font-sans text-text-secondary flex items-start gap-2">
              <span className="text-teal font-semibold shrink-0 uppercase font-data text-xs mt-0.5">Scientific Caveat:</span>
              <span className="leading-relaxed">
                Sensitivity ranges show physical sensitivity to threshold selection. They quantify model uncertainty, but do not replace
                in-situ validation or high-resolution optical truth data.
              </span>
            </div>
          </div>
        </GraticuleFrame>
        </section>

        {/* Limitations Section */}
        <div id="physical-mechanisms" className="border border-hairline rounded-[2px] bg-surface p-6 md:p-8 scroll-mt-8">
          <div className="flex items-center gap-2 mb-4 border-b border-hairline pb-3">
            <span className="inline-block w-2.5 h-2.5 bg-rust" />
            <h2 className="text-xl md:text-2xl font-headline font-semibold text-text-primary">
              Physical & Methodological Limitations
            </h2>
          </div>
          <p className="text-sm text-text-secondary leading-relaxed mb-6">
            Synthetic Aperture Radar provides reliable all-weather imaging, but remote sensing users must account for the
            fundamental physical constraints of C-band radar and automated thresholding:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-text-secondary">
            <div className="space-y-2">
              <h3 className="font-headline font-semibold text-sm text-text-primary">
                1. No Groundwater Penetration
              </h3>
              <p className="leading-relaxed">
                Sentinel-1 operates in C-band (center frequency <span className="font-data text-text-primary">5.405 GHz</span>,
                wavelength ~<span className="font-data text-text-primary">5.6 cm</span>). C-band microwaves cannot penetrate
                beneath the ground surface. The sensor detects only standing surface water and surface soil moisture within the uppermost
                few millimeters to centimeters of soil. It cannot measure subterranean aquifers, groundwater tables, or subsurface hydrologic flow.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-headline font-semibold text-sm text-text-primary">
                2. Wind-Roughened Water Artifacts
              </h3>
              <p className="leading-relaxed">
                The specular reflection assumption requires relatively calm water. Strong winds or surface currents create capillary waves
                and chop that induce Bragg resonance scattering back toward the satellite. A wind-roughened open water surface can exhibit
                backscatter values above <span className="font-data text-rust">-16 dB</span>, causing it to resemble bare land
                and evade detection under fixed-threshold classification.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-headline font-semibold text-sm text-text-primary">
                3. Seasonal Timing for River Erosion
              </h3>
              <p className="leading-relaxed">
                To evaluate genuine riverbank erosion, analysts must compare scenes acquired during the same hydrological season
                (e.g., comparing low-water dry season images from successive years). Comparing a peak-monsoon flood image against a dry-season
                baseline conflates seasonal stage height fluctuations with permanent morphological bank retreat.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-headline font-semibold text-sm text-text-primary">
                4. Regional Threshold Calibration Required
              </h3>
              <p className="leading-relaxed">
                Default thresholds (<span className="font-data">-16 dB</span> for VV water, <span className="font-data">-22 dB</span> for VH water,
                and <span className="font-data">-3 dB</span> for canopy loss) are empirical global baselines. Backscatter distributions vary with
                soil moisture, incidence angle, surface roughness, and vegetation density. Thresholds should be locally validated and calibrated
                for each target geographic region.
              </p>
            </div>

            <div className="space-y-2 md:col-span-2 border-t border-hairline pt-4">
              <h3 className="font-headline font-semibold text-sm text-text-primary">
                5. Indicative, Not Survey-Grade
              </h3>
              <p className="leading-relaxed">
                All classifications, segmented polygons, and computed metric areas (km²) generated by this pipeline are automated satellite
                estimates designed for rapid situational screening, disaster monitoring, and regional trend analysis. They do not constitute
                cadastral, legal, or engineering survey-grade measurements.
              </p>
            </div>
          </div>
        </div>

        {/* Accessibility Section */}
        <div id="accessibility" className="border border-hairline rounded-[2px] bg-surface p-6 md:p-8 scroll-mt-8">
          <div className="flex items-center gap-2 mb-4 border-b border-hairline pb-3">
            <span className="inline-block w-2.5 h-2.5 bg-teal" />
            <h2 className="text-xl md:text-2xl font-headline font-semibold text-text-primary">
              Accessibility &amp; Assistive Technology
            </h2>
          </div>
          <p className="text-sm text-text-secondary leading-relaxed mb-6">
            WCAG 2.2 AA is a design target; no formal accessibility audit has been done.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-text-secondary">
            <div className="space-y-2">
              <h3 className="font-headline font-semibold text-sm text-text-primary">
                1. Live State Announcer
              </h3>
              <p className="leading-relaxed">
                An application-wide live announcer provides <span className="font-data text-teal">aria-live=&quot;polite&quot;</span> and <span className="font-data text-rust">aria-live=&quot;assertive&quot;</span> vocalizations for state transitions that visual users notice instantly (such as case selection, analysis completion, file drop validation, and AI interpretation updates).
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-headline font-semibold text-sm text-text-primary">
                2. Keyboard Operability &amp; Outlines
              </h3>
              <p className="leading-relaxed">
                All controls, tabs, case chips, and modal dialogues are operable via keyboard navigation. Focus rings strictly adhere to design system guidelines, utilizing crisp <span className="font-data text-teal">outline</span> rules rather than box shadows, maintaining at least 3:1 contrast against adjacent surfaces. A &quot;Skip to main content&quot; link is the first focusable item on every page.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-headline font-semibold text-sm text-text-primary">
                3. Text Alternatives for Map Visualizations
              </h3>
              <p className="leading-relaxed">
                Visual rasters and map overlays convey no spatial semantics to screen reader users. The application attaches an accessible text summary below every map viewport, documenting case name, mode, observation periods, headline affected area in square kilometers, sensitivity classification, and reliability caveats.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-headline font-semibold text-sm text-text-primary">
                4. Reduced Motion Preferences
              </h3>
              <p className="leading-relaxed">
                All animations, pulsing badges, starry hero animations, and imagery scanning sweeps respect the operating system <span className="font-data text-teal">prefers-reduced-motion</span> setting, immediately halting all non-essential visual motion.
              </p>
            </div>
          </div>
        </div>

        {/* Chiku Voice Guide Section */}
        <div className="border border-hairline rounded-[2px] bg-surface p-6 md:p-8">
          <div className="flex items-center gap-2 mb-4 border-b border-hairline pb-3">
            <span className="inline-block w-2.5 h-2.5 bg-teal" />
            <h2 className="text-xl md:text-2xl font-headline font-semibold text-text-primary">
              Chiku Voice Guide Architecture
            </h2>
          </div>
          <p className="text-sm text-text-secondary leading-relaxed mb-4">
            Across TerraPulse pages (<span className="font-data text-teal">/</span>, <span className="font-data text-teal">/explore</span>, <span className="font-data text-teal">/how-it-works</span>, <span className="font-data text-teal">/data-sources</span>), our interactive guide <strong>Chiku</strong> translates complex Synthetic Aperture Radar metrics into concise, natural-language audio and visual explanations:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-text-secondary">
            <div className="space-y-2">
              <h3 className="font-headline font-semibold text-sm text-text-primary">
                1. Client-Side Web Speech &amp; Gesture Activation
              </h3>
              <p className="leading-relaxed">
                Narration runs entirely in-browser via standard Web Speech API (<span className="font-data text-teal">window.speechSynthesis</span>). Voice is <strong>OFF by default</strong> and starts only after the user presses <strong>Voice on</strong>, <strong>Test voice</strong>, or <strong>Explain this view</strong> because modern browsers block speech synthesis until an explicit user gesture occurs.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-headline font-semibold text-sm text-text-primary">
                2. Explain This View, Full/Short Detail &amp; Stop Control
              </h3>
              <p className="leading-relaxed">
                The <strong>Explain this view</strong> button triggers an immediate breakdown of the active case study or page orientation. Users can switch between <strong>Full Narration</strong> (headline, honest threshold setting disclaimer, tested perturbation range, mathematical sensitivity class, radar filtering methodology, and data-derived reliability notes) and <strong>Short Narration</strong> (headline plus sensitivity class). An immediate <strong>Stop</strong> button halts audio playback on demand.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-headline font-semibold text-sm text-text-primary">
                3. Status Line, Debug Panel &amp; Queue Scheduler
              </h3>
              <p className="leading-relaxed">
                A plain-text status line displays real-time synthesis state (<span className="font-data text-teal">Voice off</span>, <span className="font-data text-teal">Voice ready (&lt;voice name&gt;)</span>, <span className="font-data text-teal">Speaking...</span>). Setting <span className="font-data text-teal">localStorage.setItem(&apos;chikuDebug&apos;, &apos;1&apos;)</span> attaches a diagnostic panel displaying the last 12 scheduled events, priorities, and outcomes.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-headline font-semibold text-sm text-text-primary">
                4. Voice Troubleshooting &amp; Visual Mirroring
              </h3>
              <p className="leading-relaxed">
                All spoken lines are concurrently displayed in an always-visible text bubble (<span className="font-data text-teal">aria-hidden=&quot;true&quot;</span>) for deaf users. If no sound plays: verify the browser is not muted in the <strong>Windows Volume Mixer</strong>, ensure an English voice is installed in Windows Settings, and note that Chiku automatically falls back to local voices if cloud voices stall.
              </p>
            </div>
          </div>
        </div>

        {/* AI Usage Disclosure */}
        <section id="ai-usage" className="scroll-mt-8">
          <GraticuleFrame>
            <div className="p-6 md:p-8 bg-surface rounded-[2px]">
              <div className="flex items-center gap-2 mb-3">
                <span className="inline-block w-2.5 h-2.5 bg-teal" />
                <h2 className="text-xl md:text-2xl font-headline font-semibold text-text-primary">
                  AI Usage Disclosure
                </h2>
              </div>
              <p className="text-sm text-text-secondary leading-relaxed max-w-3xl mb-6">
                TerraPulse adheres to strict scientific honesty and transparency regarding the role of Artificial Intelligence:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-text-secondary">
                <div className="space-y-2 border border-hairline p-4 rounded-[2px] bg-surface-2">
                  <h3 className="font-headline font-semibold text-sm text-text-primary">
                    1. Optional Text Summary (No Calculations)
                  </h3>
                  <p className="leading-relaxed">
                    The AI Insight panel uses an optional Large Language Model (Google Gemini API, when a key is configured) strictly to draft a plain English summary of pre-calculated metrics. This runs <strong>only when an API key is configured</strong> on the server; otherwise, the platform serves a fully deterministic offline template. All numbers shown come from the deterministic pipeline. The AI only writes text from those numbers; AI-generated text can contain errors, so check it against the numbers.
                  </p>
                </div>

                <div className="space-y-2 border border-hairline p-4 rounded-[2px] bg-surface-2">
                  <h3 className="font-headline font-semibold text-sm text-text-primary">
                    2. 100% Deterministic Core Pipeline
                  </h3>
                  <p className="leading-relaxed">
                    All satellite data processing, backscatter thresholding, changed area totals, sensitivity analysis ranges, raster visualizations, vector polygons, and Chiku voice narration lines are generated entirely by deterministic Python and TypeScript code without generative models.
                  </p>
                </div>

                <div className="space-y-2 border border-hairline p-4 rounded-[2px] bg-surface-2">
                  <h3 className="font-headline font-semibold text-sm text-text-primary">
                    3. AI-Assisted Development
                  </h3>
                  <p className="leading-relaxed">
                    AI-assisted developer tools were utilized during the project development lifecycle for code authoring, testing, and interface design assistance. All scientific algorithms and data outputs were independently reviewed and verified.
                  </p>
                </div>
              </div>
            </div>
          </GraticuleFrame>
        </section>

        {/* What this project does not do */}
        <section id="what-we-do-not-do" className="scroll-mt-8">
          <GraticuleFrame>
            <div className="p-6 md:p-8 bg-surface rounded-[2px]">
              <div className="flex items-center gap-2 mb-3">
                <span className="inline-block w-2 h-2 rounded-[2px] bg-rust shrink-0" aria-hidden="true" />
                <h2 className="text-xl md:text-2xl font-headline font-semibold text-text-primary">
                  What this project does not do
                </h2>
              </div>
              <p className="text-sm font-sans text-text-secondary leading-relaxed max-w-3xl mb-6">
                To maintain rigorous scientific honesty and prevent misuse during disasters, we explicitly document the operational boundaries of this platform:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm font-sans text-text-secondary">
                <div className="p-4 bg-surface-2 border border-hairline rounded-[2px] space-y-2">
                  <h3 className="font-headline font-semibold text-base text-text-primary">
                    1. No Forecasting
                  </h3>
                  <p className="leading-relaxed">
                    It does not forecast floods, fires, or river erosion. The platform observes surface changes between historical satellite passes and does not make future predictions.
                  </p>
                </div>

                <div className="p-4 bg-surface-2 border border-hairline rounded-[2px] space-y-2">
                  <h3 className="font-headline font-semibold text-base text-text-primary">
                    2. No Evacuation or Safety Advice
                  </h3>
                  <p className="leading-relaxed">
                    It does not give evacuation, relief, or safety advice. Results are retrospective environmental indicators and must not be used for tactical emergency dispatch or casualty estimation.
                  </p>
                </div>

                <div className="p-4 bg-surface-2 border border-hairline rounded-[2px] space-y-2">
                  <h3 className="font-headline font-semibold text-base text-text-primary">
                    3. Uncalibrated Empirical Thresholds &amp; Sensitivity Ranges
                  </h3>
                  <p className="leading-relaxed">
                    Headline metrics use fixed default thresholds (-16.0 dB for VV water inundation and surface water, -22.0 dB for VH water, and -3.0 dB for forest canopy loss) combined with a 5-pixel median filter and small-patch filtering (&lt; 20 pixels), presented alongside tested perturbation ranges (±2 dB). They are empirical baselines, not calibrated ground truth.
                  </p>
                </div>

                <div className="p-4 bg-surface-2 border border-hairline rounded-[2px] space-y-2">
                  <h3 className="font-headline font-semibold text-base text-text-primary">
                    4. Provisional NISAR Data
                  </h3>
                  <p className="leading-relaxed">
                    The NISAR results use PROVISIONAL data that will be reprocessed by the science data system, and currently cover a single geometry and part of the study area (NW 32.4% window).
                  </p>
                </div>

                <div className="p-4 bg-surface-2 border border-hairline rounded-[2px] space-y-2">
                  <h3 className="font-headline font-semibold text-base text-text-primary">
                    5. Demographic Estimates (Four Core Limitations)
                  </h3>
                  <p className="leading-relaxed">
                    Demographic exposure numbers are modelled estimates, not counts of displaced, affected, or injured people:
                  </p>
                  <ul className="list-disc pl-5 space-y-1.5 text-sm text-text-secondary leading-relaxed">
                    <li>
                      <strong className="text-text-primary">Estimate of residents in water extent:</strong> The figure estimates how many people live inside the mapped flood extent based on residential density—it is NOT a count of displaced, affected, or injured people.
                    </li>
                    <li>
                      <strong className="text-text-primary">Two-year temporal mismatch:</strong> The population raster (WorldPop 2020) is from 2020, while the analyzed flood occurred in 2022. Local populations will have grown or moved in those two years.
                    </li>
                    <li>
                      <strong className="text-text-primary">Uniform cell distribution:</strong> The method assumes population is spread evenly inside each ~100 m grid cell (areal redistribution without local land-cover weighting).
                    </li>
                    <li>
                      <strong className="text-text-primary">Radar threshold dependence:</strong> The result depends directly on the backscatter threshold: the default −16.0 dB yields about 74,000 people, but across the sweep (−18.0 dB to −14.0 dB) the estimate spans 57,000 to 94,000 people.
                    </li>
                  </ul>
                </div>

                <div className="p-4 bg-surface-2 border border-hairline rounded-[2px] space-y-2">
                  <h3 className="font-headline font-semibold text-base text-text-primary">
                    6. Independent Validation Status
                  </h3>
                  <p className="leading-relaxed">
                    Surface classifications reflect radar backscatter relative to a threshold and have not been compared with ground observations. No result is claimed as validated unless explicitly cross-referenced with a published reference dataset.
                  </p>
                </div>
              </div>
            </div>
          </GraticuleFrame>
        </section>

        {/* Google Earth Engine Export Guide */}
        <section id="earth-engine-export">
          <GraticuleFrame>
            <div className="p-6 md:p-8 bg-surface rounded-[2px] space-y-6">
              <div className="flex items-center gap-2 mb-1">
                <span className="inline-block w-2 h-2 rounded-none bg-teal" />
                <h2 className="text-xl md:text-2xl font-headline font-semibold text-text-primary">
                  Google Earth Engine Export Guide
                </h2>
              </div>
              <p className="text-sm md:text-base text-text-secondary leading-relaxed">
                TerraPulse generates reproducible Google Earth Engine export scripts to extract co-registered Sentinel-1 radar pairs. This guide explains the orbit geometry requirements, seasonal comparability guidelines, export scale calculation, and execution procedure.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border border-hairline p-5 rounded-[2px] bg-surface-2 space-y-2">
                  <h3 className="font-headline font-semibold text-base text-text-primary">
                    1. Single Orbit Geometry Requirement
                  </h3>
                  <p className="text-sm text-text-secondary leading-relaxed">
                    Synthetic Aperture Radar is a side-looking instrument. Topographic features, buildings, and tree canopies create geometric parallax including foreshortening, layover, and radar shadows. Comparing scenes from mixed flight directions (such as ascending versus descending passes) or different relative orbit tracks causes false apparent backscatter changes. TerraPulse enforces single-orbit geometry for both baseline and comparison windows to guarantee identical incidence angles and viewing geometry.
                  </p>
                </div>

                <div className="border border-hairline p-5 rounded-[2px] bg-surface-2 space-y-2">
                  <h3 className="font-headline font-semibold text-base text-text-primary">
                    2. Seasonal Window Comparability
                  </h3>
                  <p className="text-sm text-text-secondary leading-relaxed">
                    Radar backscatter responds strongly to dielectric constant shifts caused by soil moisture, standing water, and vegetation biomass. In agricultural and wetland areas, crop growth cycles and dry-season moisture differences can mimic surface changes. For riverbank erosion or forest monitoring, select date windows from the same calendar months across different years to isolate structural changes from seasonal phenology.
                  </p>
                </div>

                <div className="border border-hairline p-5 rounded-[2px] bg-surface-2 space-y-2">
                  <h3 className="font-headline font-semibold text-base text-text-primary">
                    3. Scale Selection &amp; Pixel Budget
                  </h3>
                  <p className="text-sm text-text-secondary leading-relaxed">
                    Export scale is computed dynamically using the smallest multiple of 10 meters such that the largest dimension does not exceed 1,500 pixels. This keeps exported GeoTIFF pairs within 10 to 20 MB, preventing memory exhaustion and ensuring rapid deterministic execution in the analysis service.
                  </p>
                </div>

                <div className="border border-hairline p-5 rounded-[2px] bg-surface-2 space-y-2">
                  <h3 className="font-headline font-semibold text-base text-text-primary">
                    4. Execution Steps in Google Earth Engine
                  </h3>
                  <ol className="list-decimal pl-5 text-sm text-text-secondary space-y-1.5 leading-relaxed">
                    <li>Copy the generated script from the Area Picker export card.</li>
                    <li>Open the Google Earth Engine Code Editor (code.earthengine.google.com).</li>
                    <li>Paste the script into the center editor pane and click Run.</li>
                    <li>Inspect the rendered layers on the interactive map to verify geometry.</li>
                    <li>Navigate to the Tasks tab in the upper-right pane.</li>
                    <li>Click Run next to each export task to save image_a and image_b to Google Drive.</li>
                  </ol>
                </div>
              </div>

              {/* Subsection: Run the analysis service locally */}
              <div className="border-t border-hairline pt-6 space-y-3">
                <h3 className="font-headline font-semibold text-lg text-text-primary">
                  Run the analysis service locally
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed">
                  To analyse custom GeoTIFF pairs or run live Earth Engine fetching directly from the web interface, start the FastAPI companion service:
                </p>
                <div className="bg-surface-2 border border-hairline p-4 rounded-[2px] font-data text-xs text-ink space-y-2">
                  <p className="text-text-secondary"># 1. Install prerequisites (Python 3.10+) and authenticate with Earth Engine:</p>
                  <p className="text-teal font-semibold">cd python-service</p>
                  <p className="text-teal font-semibold">pip install -r requirements.txt</p>
                  <p className="text-teal font-semibold">earthengine authenticate</p>
                  <p className="text-text-secondary mt-2"># 2. Configure project ID and start the local server on port 8000:</p>
                  <p className="text-teal font-semibold">export EARTHENGINE_PROJECT=your-project-id</p>
                  <p className="text-teal font-semibold">uvicorn api:app --reload --port 8000</p>
                </div>
                <p className="text-xs text-text-secondary font-sans leading-relaxed">
                  The web application connects to <code className="font-data text-ink">http://localhost:8000</code> to process uploaded GeoTIFF files or fetch Sentinel-1 acquisitions on demand. Automated analysis enforces single-orbit geometry and spatial median compositing; results are indicative.
                </p>
              </div>
            </div>
          </GraticuleFrame>
        </section>
      </div>
        </motion.div>
      </div>
    </div>
  );
}
