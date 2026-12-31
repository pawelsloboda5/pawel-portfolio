import ScrollReveal from './ScrollReveal';
import { socialLinks } from '../data/links';

/**
 * ForkPortfolio Component
 * Minimalistic design with clean typography and improved readability
 */
export default function ForkPortfolio() {
  return (
    <ScrollReveal variant="fade" duration={600} threshold={0.15}>
      <div>
        {/* Content */}
        <div className="max-w-2xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-[var(--color-text-primary)] mb-6">
            Fork this site
          </h2>

          <p className="text-lg text-[var(--color-text-secondary)] leading-relaxed mb-8">
            The code for this site is public. You can fork it for your own portfolio or to learn from, but not for commercial use. The layout is based on Brittany Chiang’s portfolio, so please credit both of us.
          </p>

          {/* Astro vs Next.js Highlight Box */}
          <div className="mb-8 p-5 rounded-lg bg-[var(--color-background-secondary)]/30">
            <h3 className="font-semibold text-[var(--color-text-primary)] mb-3">Why Astro?</h3>
            <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed mb-4">
              Most of this page never changes, so Astro sends it as plain HTML. JavaScript is added for the animations, the project filter and the chatbot.
            </p>
            
            {/* Tech Stack Pills */}
            <div className="flex flex-wrap gap-2">
              <span className="text-xs px-3 py-1 rounded-full bg-[var(--color-accent-primary)]/10 text-[var(--color-accent-primary)] font-mono">
                Astro 5
              </span>
              <span className="text-xs px-3 py-1 rounded-full bg-[var(--color-accent-primary)]/10 text-[var(--color-accent-primary)] font-mono">
                React 19
              </span>
              <span className="text-xs px-3 py-1 rounded-full bg-[var(--color-accent-primary)]/10 text-[var(--color-accent-primary)] font-mono">
                TypeScript
              </span>
              <span className="text-xs px-3 py-1 rounded-full bg-[var(--color-accent-primary)]/10 text-[var(--color-accent-primary)] font-mono">
                Tailwind CSS 4
              </span>
            </div>
          </div>

          {/* CTA Button */}
          <a 
            href={socialLinks.portfolioRepo}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border-2 border-[var(--color-accent-primary)] text-[var(--color-accent-primary)] px-8 py-3 rounded-lg font-medium text-base hover:bg-[var(--color-accent-primary)]/10 transition-all duration-200"
          >
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              width="20" 
              height="20" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
            </svg>
            View on GitHub
          </a>
        </div>
      </div>
    </ScrollReveal>
  );
}
