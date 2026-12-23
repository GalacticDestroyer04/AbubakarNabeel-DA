import { ArrowDown, Check } from 'lucide-react';
import type { InvestigationStage, InvestigationStateSummary } from '../types/investigation';

export interface InvestigationReportProps {
  progress: InvestigationStateSummary;
  onViewContactDetails: () => void;
}

const STAGE_META: Record<
  InvestigationStage,
  {
    headerLabel: string;
    statusColorClass: string;
    indicatorColorClass: string;
    barColorClass: string;
  }
> = {
  initial: {
    headerLabel: 'Open Case',
    statusColorClass: 'text-[#E04350]',
    indicatorColorClass: 'bg-[#A71924]',
    barColorClass: 'bg-[#A71924]',
  },
  partial: {
    headerLabel: 'Active Review',
    statusColorClass: 'text-[#D8B273]',
    indicatorColorClass: 'bg-[#C99B4E]',
    barColorClass: 'bg-[#C99B4E]',
  },
  identified: {
    headerLabel: 'Evidence Complete',
    statusColorClass: 'text-[#73C196]',
    indicatorColorClass: 'bg-[#4E9A74]',
    barColorClass: 'bg-[#4E9A74]',
  },
  located: {
    headerLabel: 'Concluded',
    statusColorClass: 'text-[#8AD4AB]',
    indicatorColorClass: 'bg-[#5CB386]',
    barColorClass: 'bg-[#5CB386]',
  },
};

export function InvestigationReport({
  progress,
  onViewContactDetails,
}: InvestigationReportProps) {
  const meta = STAGE_META[progress.stage];
  const isAssociationsPending =
    progress.knownAssociations.toLowerCase() === 'information pending';
  const progressScale = Math.max(0, Math.min(1, progress.progressPercent / 100));

  return (
    <section
      aria-labelledby="report-heading"
      className="relative flex flex-col items-center pt-10 pb-14 sm:pt-12 sm:pb-16"
    >
      <div
        data-testid="investigation-report-panel"
        data-stage={progress.stage}
        className={`w-full max-w-[840px] border border-[#EFEAE2]/12 bg-[#101116]/92 px-5 py-6 transition-colors duration-300 sm:px-9 sm:py-8 ${
          progress.stage === 'located' ? 'report-panel-located' : ''
        }`}
        style={{
          boxShadow:
            '0 22px 48px -18px rgba(0, 0, 0, 0.88), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
        }}
      >
        {/* Compact panel header */}
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-[#EFEAE2]/10 pb-4">
          <div className="flex items-baseline gap-3">
            <h2
              id="report-heading"
              className="font-display text-[1.15rem] font-semibold uppercase tracking-[0.16em] text-[#EFEAE2]"
            >
              Investigation Report
            </h2>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8F877D]">
              Ref. 01
            </span>
          </div>
          <span
            className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#A69F96]"
            aria-hidden="true"
          >
            {meta.headerLabel}
          </span>
        </div>

        {/* Top row: Investigation Status & Dynamic Progress */}
        <div className="mt-6 grid grid-cols-1 gap-x-10 gap-y-6 sm:grid-cols-2">
          {/* A. Investigation Status */}
          <div className="border-b border-[#EFEAE2]/8 pb-5 sm:border-b-0 sm:pb-0">
            <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#A69F96]">
              Investigation Status
            </p>
            <div
              key={progress.status}
              role="status"
              aria-live="polite"
              data-testid="investigation-status"
              className={`report-status-transition mt-2 flex items-center gap-2.5 ${
                progress.stage === 'located' ? 'report-status-located' : ''
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 shrink-0 rotate-45 transition-colors duration-300 ${meta.indicatorColorClass}`}
              />
              <span
                className={`font-display text-[1.22rem] font-semibold uppercase leading-none tracking-[0.09em] transition-colors duration-300 ${meta.statusColorClass}`}
              >
                {progress.status}
              </span>
            </div>
          </div>

          {/* B. Investigation Progress */}
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#A69F96]">
                Evidence Recovered
              </p>
              <span
                data-testid="evidence-count"
                className="font-mono text-[1.08rem] font-medium tabular-nums tracking-[0.06em] text-[#EFEAE2]"
              >
                {progress.evidenceDisplay}
              </span>
            </div>

            <div
              role="progressbar"
              aria-label="Investigation evidence recovery progress"
              aria-valuemin={0}
              aria-valuemax={progress.totalEvidence}
              aria-valuenow={progress.recoveredCount}
              aria-valuetext={`${progress.recoveredCount} of ${progress.totalEvidence} evidence files examined`}
              className="mt-3 h-1.5 w-full overflow-hidden rounded-[1px] bg-[#EFEAE2]/10"
            >
              <div
                data-testid="evidence-progress-bar"
                className={`report-progress-fill h-full w-full ${meta.barColorClass}`}
                style={{ transform: `scaleX(${progressScale})` }}
              />
            </div>

            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#9E958A] tabular-nums">
              {progress.progressPercent}% Examined
            </p>
          </div>
        </div>

        {/* Middle row: Known Associations & Investigator's Notes */}
        <dl className="mt-6 grid grid-cols-1 gap-x-10 gap-y-5 border-t border-[#EFEAE2]/10 pt-5 sm:grid-cols-2">
          {/* C. Known Associations */}
          <div>
            <dt className="font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#A69F96]">
              Known Associations
            </dt>
            <dd
              className={`mt-1.5 text-[0.96rem] leading-relaxed ${
                isAssociationsPending
                  ? 'italic text-[#A69F96]'
                  : 'font-normal text-[#E2DCD2]'
              }`}
            >
              {progress.knownAssociations}
            </dd>
          </div>

          {/* D. Investigator's Notes */}
          <div>
            <dt className="font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#A69F96]">
              Investigator&apos;s Notes
            </dt>
            <dd
              key={progress.investigatorNotes}
              aria-live="polite"
              data-testid="investigator-notes"
              className="report-status-transition mt-1.5 text-[0.96rem] font-normal leading-relaxed text-[#E2DCD2]"
            >
              {progress.investigatorNotes}
            </dd>
          </div>
        </dl>

        {/* Dynamic Chronological Evidence Log */}
        <div className="mt-6 border-t border-[#EFEAE2]/10 pt-5">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#A69F96]">
              Evidence Log
            </h3>
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8F877D]">
              Discovery Order
            </span>
          </div>

          <ol
            data-testid="evidence-log"
            className="mt-3 divide-y divide-[#EFEAE2]/8 border-t border-b border-[#EFEAE2]/8"
          >
            {progress.evidenceLog.map((entry) => {
              const isFound = entry.status === 'FOUND';
              return (
                <li
                  key={entry.id}
                  data-log-id={entry.id}
                  data-log-status={entry.status}
                  className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 py-3 transition-colors duration-300 ${
                    isFound ? 'evidence-log-found' : ''
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span
                      aria-hidden="true"
                      className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-[1px] border transition-colors duration-200 ${
                        isFound
                          ? 'border-[#4E9A74]/70 bg-[#4E9A74]/18 text-[#73C196]'
                          : 'border-[#EFEAE2]/20 bg-transparent'
                      }`}
                    >
                      {isFound && <Check className="h-3 w-3" strokeWidth={2.5} />}
                    </span>

                    <div className="min-w-0 flex-1">
                      <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[#A69F96] tabular-nums">
                        {entry.evidenceNumber}
                      </span>
                      <span
                        className={`block break-words text-[0.94rem] leading-snug ${
                          isFound ? 'text-[#EFEAE2]' : 'text-[#C2B9AD]'
                        }`}
                      >
                        {entry.title}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] whitespace-nowrap ${
                      isFound ? 'text-[#73C196]' : 'text-[#8F877D]'
                    }`}
                  >
                    {entry.status}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Final Investigation Action (shown once all evidence files have been opened) */}
        {progress.canViewContactAction && (
          <div className="report-action-reveal mt-6 flex flex-col items-start justify-between gap-3 border-t border-[#A71924]/30 pt-5 sm:flex-row sm:items-center">
            <p className="text-[0.92rem] text-[#C8C0B4]">
              {progress.contactLocated
                ? 'Contact details located below.'
                : 'All available project files reviewed.'}
            </p>
            <button
              type="button"
              onClick={onViewContactDetails}
              className="inline-flex min-h-[44px] w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[2px] border border-[#A71924]/80 bg-[#8E131D]/90 px-5 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#F6F1E9] transition-colors duration-150 hover:border-[#DC2F3E] hover:bg-[#A71924] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EFEAE2] whitespace-nowrap sm:w-auto"
            >
              <span>View Contact Details</span>
              <ArrowDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
