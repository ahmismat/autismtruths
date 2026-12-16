import React from "react";
import Link from "next/link";
import { SOCIAL_LINKS, USEFUL_LINKS, type SocialLinkItem } from "@/lib/navigation";
import AutismTruthsLogo from "./AutismTruthsLogo";

function ModernSocialIcon({ id }: { id: SocialLinkItem["id"] }) {
  switch (id) {
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill="currentColor" aria-hidden="true">
          <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.4H7.5v3.2h2.7V21h3.3Z" />
        </svg>
      );
    case "x":
      return (
        <svg viewBox="0 0 24 24" className="w-[16px] h-[16px]" fill="currentColor" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
        </svg>
      );
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill="currentColor" aria-hidden="true">
          <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
        </svg>
      );
    case "podcasts":
      return (
        <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="12" cy="11" r="2.2" fill="currentColor" stroke="none" />
          <path strokeLinecap="round" d="M8.5 14.5a5 5 0 1 1 7 0M5.6 17.4a9 9 0 1 1 12.8 0" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 13.5V21" />
        </svg>
      );
  }
}

export default function SiteFooter() {
  return (
    <footer className="w-full bg-[#F0F8FD] border-t border-[#C4E2F2] mt-12">
      <div className="h-[3px] w-full flex">
        <div className="flex-1 bg-[#F07C24]" />
        <div className="flex-1 bg-[#0086C9]" />
        <div className="flex-1 bg-[#00A6A6]" />
        <div className="flex-1 bg-[#2EA043]" />
        <div className="flex-1 bg-[#D9433E]" />
      </div>
      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 py-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <AutismTruthsLogo compact />

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13.5px] font-normal text-[#254556]">
            {USEFUL_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#0A6C8F] hover:underline underline-offset-4 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {SOCIAL_LINKS.map((s) =>
              s.external ? (
                <a
                  key={s.id}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={s.label}
                  aria-label={s.label}
                  className="w-9 h-9 rounded-full bg-white border border-[#B8DCEF] text-[#0A5A78] flex items-center justify-center hover:border-[#0A6C8F] hover:bg-[#0A6C8F] hover:text-white transition-colors"
                >
                  <ModernSocialIcon id={s.id} />
                </a>
              ) : (
                <Link
                  key={s.id}
                  href={s.href}
                  title={s.label}
                  aria-label={s.label}
                  className="w-9 h-9 rounded-full bg-white border border-[#B8DCEF] text-[#0A5A78] flex items-center justify-center hover:border-[#0A6C8F] hover:bg-[#0A6C8F] hover:text-white transition-colors"
                >
                  <ModernSocialIcon id={s.id} />
                </Link>
              )
            )}
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-[#CBE4F2] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[12.5px] font-normal text-[#486B7D]">
          <span>
            Developmental Neurology Associates &bull; 2306 N Alexander Drive, Baytown, TX 77520
          </span>
          <span>Phone / Fax: 281-837-3159</span>
        </div>
      </div>
    </footer>
  );
}
