import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export function PageHero({
  eyebrow,
  title,
  description,
  primary,
  secondary,
  compact = false,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  primary?: { href: string; label: string };
  secondary?: { href: string; label: string };
  compact?: boolean;
}) {
  return (
    <section
      className={cn(
        'relative overflow-hidden rounded-[2rem] px-6 py-12 md:px-10',
        compact ? 'py-10' : 'py-14 md:py-16',
      )}
      style={{
        background: 'rgba(10, 7, 4, 0.55)',
        border: '1px solid rgba(255,220,130,0.14)',
        boxShadow: '0 24px 80px -28px rgba(10,6,2,0.6), inset 0 1px 0 rgba(255,220,130,0.1)',
        backdropFilter: 'blur(24px) saturate(1.4)',
        WebkitBackdropFilter: 'blur(24px) saturate(1.4)',
      }}
    >
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 10% 10%, rgba(240,190,80,0.12), transparent 50%), radial-gradient(circle at 90% 90%, rgba(200,120,30,0.08), transparent 40%)',
        }}
      />
      <div
        aria-hidden
        className="absolute top-0 left-8 right-8 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(220,170,60,0.5), transparent)' }}
      />
      <div className="relative max-w-3xl space-y-6">
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-amber-300">
            {eyebrow}
          </p>
        ) : null}
        <h1
          className="font-serif text-4xl leading-tight text-white md:text-6xl"
          style={{ textShadow: '0 2px 24px rgba(0,0,0,0.5)' }}
        >
          {title}
        </h1>
        <p className="max-w-2xl text-base leading-8 text-stone-300 md:text-lg">{description}</p>
        {primary || secondary ? (
          <div className="flex flex-wrap items-center gap-4 pt-2">
            {primary ? (
              <Link
                href={primary.href as any}
                className="ecl-primary-button inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition"
              >
                {primary.label}
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : null}
            {secondary ? (
              <Link
                href={secondary.href as any}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/15"
              >
                {secondary.label}
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
