import { useState } from 'react';
import { SUBJECT_PROFILE } from '../data/investigationData';
import { Pushpin } from './Pushpin';

export interface HeroSectionProps {
  name?: string;
  portraitSrc?: string;
  portraitAlt?: string;
  statement?: string;
}

export function HeroSection({
  name = SUBJECT_PROFILE.fullName,
  portraitSrc = SUBJECT_PROFILE.portraitSrc,
  portraitAlt = SUBJECT_PROFILE.portraitAlt,
  statement = SUBJECT_PROFILE.statement,
}: HeroSectionProps) {
  const [imageError, setImageError] = useState(false);

  const highlightPhrase = 'right person';
  const phraseIndex = statement.indexOf(highlightPhrase);
  const statementBefore =
    phraseIndex >= 0 ? statement.slice(0, phraseIndex) : statement;
  const statementAfter =
    phraseIndex >= 0
      ? statement.slice(phraseIndex + highlightPhrase.length)
      : '';

  return (
    <section
      aria-labelledby="subject-heading"
      className="relative flex flex-col items-center pt-12 pb-12 sm:pt-14 sm:pb-14 md:pt-16 md:pb-16"
    >
      {/* Subject Name — prominent refined serif display heading */}
      <h1
        id="subject-heading"
        className="hero-settle text-center text-[clamp(1.85rem,4.4vw,3.35rem)] font-semibold uppercase leading-[1.12] tracking-[0.14em] text-[#F2EDE4] [text-wrap:balance]"
        style={{
          fontFamily: 'var(--font-hero-serif)',
          textShadow: '0 4px 26px rgba(0, 0, 0, 0.92)',
        }}
      >
        {name}
      </h1>

      {/* Physical Identification Photograph pinned to the investigation file */}
      <div className="hero-settle-delay relative mt-8 flex flex-col items-center sm:mt-9">
        <figure className="relative mx-auto w-[224px] sm:w-[252px] md:w-[272px]">
          <div className="hero-photo-mount relative -rotate-[1.2deg] rounded-[2px] p-2.5 pb-6 sm:p-3 sm:pb-7">
            {/* Restrained red pushpin attaching the identification print */}
            <div className="absolute left-1/2 top-0 z-20 -translate-x-1/2 -translate-y-1/2">
              <Pushpin variant="crimson" size="md" />
            </div>

            {/* Original uploaded silhouette portrait with white circular backlighting preserved */}
            <div className="relative aspect-[4/5] w-full overflow-hidden border border-[#2C241B]/45 bg-black">
              {!imageError ? (
                <img
                  src={portraitSrc}
                  alt={portraitAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <div
                  role="img"
                  aria-label={portraitAlt}
                  className="flex h-full w-full items-center justify-center bg-[#0D0E13]"
                >
                  <div className="h-32 w-32 rounded-full bg-[#EFEAE2]/10" />
                </div>
              )}

              {/* Separate HTML/CSS Question Mark overlay centered accurately over the face */}
              <div
                aria-hidden="true"
                data-testid="face-question-mark"
                className="pointer-events-none absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 select-none"
              >
                <span
                  className="block text-[clamp(4.4rem,11vw,5.75rem)] font-bold leading-none text-[#F2EDE4]"
                  style={{
                    fontFamily: 'var(--font-hero-serif)',
                    textShadow:
                      '0 2px 14px rgba(0, 0, 0, 0.9), 0 0 22px rgba(167, 25, 36, 0.45)',
                  }}
                >
                  ?
                </span>
              </div>
            </div>

            {/* Quiet archival print reference line along bottom paper margin */}
            <figcaption className="mt-2.5 flex items-center justify-between gap-3 px-0.5 font-mono text-[8.5px] uppercase tracking-[0.06em] text-[#4E3E2E] sm:text-[9.5px] sm:tracking-[0.14em]">
              <span className="whitespace-nowrap">Identification Print</span>
              <span className="shrink-0 whitespace-nowrap tabular-nums">Ref. 01</span>
            </figcaption>
          </div>

          {/* Subtle investigation-file classification stamp */}
          <div className="mt-5 flex justify-center sm:mt-6">
            <div
              data-testid="classification-stamp"
              className="classification-stamp inline-flex rotate-[1.4deg] flex-col items-center px-4 py-1.5 text-center"
            >
              <span className="font-mono text-[9.5px] font-medium uppercase tracking-[0.18em] text-[#B8AEA2]">
                SUBJECT IDENTIFICATION
              </span>
              <span className="mt-0.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#DE525E]">
                IDENTITY UNKNOWN
              </span>
            </div>
          </div>
        </figure>
      </div>

      {/* Exact tagline with restrained crimson emphasis on "right person" */}
      <p
        className="hero-settle-late mt-6 max-w-xl text-center text-[clamp(1.05rem,1.75vw,1.22rem)] font-normal tracking-[0.025em] text-[#E6E0D6] sm:mt-7"
        style={{
          textShadow: '0 2px 14px rgba(0, 0, 0, 0.85)',
        }}
      >
        {phraseIndex >= 0 ? (
          <>
            {statementBefore}
            <span className="font-medium text-[#DE4C58] underline decoration-[#A71924]/70 decoration-1 underline-offset-[5px]">
              {highlightPhrase}
            </span>
            {statementAfter}
          </>
        ) : (
          statement
        )}
      </p>
    </section>
  );
}
