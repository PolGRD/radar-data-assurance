"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Quatre entrées tiennent sur une ligne dès 320 px : sous 640 px, l'espacement se resserre et les entrées « large » se masquent.
export function NavPublique({ liens }: { liens: { href: string; label: string; large?: boolean }[] }) {
  const chemin = usePathname();
  return (
    <ul className="-mx-2 flex items-stretch sm:mx-0 sm:gap-1">
      {liens.map(({ href, label, large }) => {
        const actif = chemin === href || chemin.startsWith(`${href}/`);
        return (
          <li key={href} className={large ? "hidden sm:flex" : "flex"}>
            <Link
              href={href}
              aria-current={actif ? "page" : undefined}
              className={`relative flex items-center whitespace-nowrap rounded-t-[4px] px-2 py-2.5 text-sm font-medium max-[359px]:px-1.5 max-[359px]:text-[0.8125rem] sm:px-3 transition-colors ${
                actif ? "bg-white/12 text-white" : "text-white/80 hover:bg-white/8 hover:text-white"
              }`}
            >
              {label}
              {actif && <span aria-hidden="true" className="absolute inset-x-2 bottom-0 h-[3px] rounded-t-sm bg-white" />}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
