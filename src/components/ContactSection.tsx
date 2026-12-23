import { ArrowUpRight, Mail } from 'lucide-react';
import { CONTACT_PLACEHOLDERS } from '../data/investigationData';
import type { ContactPlaceholder } from '../types/investigation';

export interface ContactSectionProps {
  contacts?: ContactPlaceholder[];
}

function LinkedInIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-5 w-5 shrink-0"
    >
      <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19ZM8.34 10.17H5.67V18.33H8.34V10.17ZM7 5.83A1.55 1.55 0 1 0 7 8.93A1.55 1.55 0 1 0 7 5.83ZM18.33 13.45C18.33 10.97 17.01 9.81 15.24 9.81C13.82 9.81 13.18 10.59 12.82 11.14V10.17H10.16C10.2 10.93 10.16 18.33 10.16 18.33H12.82V13.77C12.82 13.52 12.84 13.28 12.91 13.1C13.11 12.6 13.56 12.09 14.32 12.09C15.32 12.09 15.67 12.85 15.67 13.97V18.33H18.33V13.45Z" />
    </svg>
  );
}

export function ContactSection({
  contacts = CONTACT_PLACEHOLDERS,
}: ContactSectionProps) {
  return (
    <footer
      aria-labelledby="contact-heading"
      className="relative flex flex-col items-center pt-10 pb-20 sm:pt-12 sm:pb-24"
    >
      <div className="w-full max-w-[840px] border-t border-[#EFEAE2]/10 pt-10">
        <div className="flex flex-col items-center text-center">
          <h2
            id="contact-heading"
            className="font-display text-[1.55rem] font-semibold uppercase tracking-[0.22em] text-[#EFEAE2]"
          >
            CONTACT
          </h2>
          <p className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#A69F96]">
            Verified Channels
          </p>
        </div>

        {/* Two prominent classified-file inspired contact actions (no raw URLs/email displayed) */}
        <ul className="mx-auto mt-8 grid w-full max-w-[680px] grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
          {contacts.map((contact, index) => {
            const isExternal = Boolean(contact.href?.startsWith('http'));
            const isLinkedIn = contact.id === 'linkedin';
            const channelCode = `Channel ${String(index + 1).padStart(2, '0')}`;

            return (
              <li key={contact.id}>
                <a
                  href={contact.href}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
                  aria-label={contact.note}
                  data-contact-id={contact.id}
                  className="contact-dossier-btn group relative flex min-h-[92px] w-full cursor-pointer items-center justify-between gap-4 overflow-hidden rounded-[2px] border border-[#E5D8C0]/16 px-6 py-5 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EFEAE2]"
                >
                  {/* Subtle top-edge crimson classified rule accent */}
                  <span
                    aria-hidden="true"
                    className="contact-dossier-rule pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-[#A71924]"
                  />

                  {/* Subtle corner archive registration ticks */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-1.5 right-1.5 h-2 w-2 border-b border-r border-[#E5D8C0]/20 transition-colors duration-200 group-hover:border-[#E04350]/65"
                  />

                  <div className="flex min-w-0 items-center gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[2px] border border-[#E5D8C0]/14 bg-[#191A22] text-[#EFEAE2] transition-colors duration-200 group-hover:border-[#A71924]/70 group-hover:bg-[#8E131D]/24 group-hover:text-[#F6F1E9]">
                      {isLinkedIn ? (
                        <LinkedInIcon />
                      ) : (
                        <Mail className="h-5 w-5 shrink-0" aria-hidden="true" />
                      )}
                    </span>

                    <div className="min-w-0">
                      <span className="block font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#9E958A] tabular-nums">
                        {channelCode}
                      </span>
                      <span className="font-display mt-1 block text-[1.24rem] font-semibold uppercase leading-none tracking-[0.14em] text-[#EFEAE2] transition-colors duration-200 group-hover:text-[#FFFFFF]">
                        {contact.label}
                      </span>
                      <span className="mt-1.5 block font-mono text-[10.5px] tracking-[0.06em] text-[#A69F96] transition-colors duration-200 group-hover:text-[#D7CFC3]">
                        {contact.placeholderValue}
                      </span>
                    </div>
                  </div>

                  <ArrowUpRight
                    aria-hidden="true"
                    className="h-4.5 w-4.5 shrink-0 text-[#9E958A] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#E04350]"
                  />
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </footer>
  );
}
