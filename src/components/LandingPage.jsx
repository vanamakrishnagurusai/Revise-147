export default function LandingPage({ onOpenAuth }) {
  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col font-body-md">
      {/* Public Marketing Navigation Bar */}
      <nav className="sticky top-0 z-40 flex items-center justify-between px-space-lg py-space-sm bg-surface/95 backdrop-blur-md border-b border-surface-container-highest max-w-[1600px] mx-auto w-full">
        <div className="flex items-center gap-space-md">
          <a href="#" className="flex items-center gap-space-xs focus:outline-none">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-on-primary font-bold text-headline-sm shadow-sm">
              R
            </div>
            <span className="font-headline-sm text-headline-sm text-on-surface tracking-tight font-semibold">
              Revise<span className="text-primary font-bold">147</span>
            </span>
          </a>
          <span className="px-space-xs py-space-2xs bg-primary-fixed text-on-primary-fixed-variant rounded text-label-xs font-label-xs tracking-wider uppercase font-semibold">
            v3.2 Spec
          </span>
        </div>

        <div className="hidden lg:flex items-center gap-space-lg text-body-sm font-body-sm font-medium text-on-surface-variant">
          <a href="#methodology" className="hover:text-primary transition-colors">Methodology</a>
          <a href="#dual-engine" className="hover:text-primary transition-colors">Dual Engine</a>
          <a href="#curriculum" className="hover:text-primary transition-colors">Curriculum</a>
          <a href="#pricing" className="hover:text-primary transition-colors">Pricing</a>
        </div>

        <div className="flex items-center gap-space-sm">
          <button
            type="button"
            onClick={() => onOpenAuth("login")}
            className="hidden sm:inline-flex items-center justify-center px-space-md h-9 text-body-sm font-body-sm font-medium text-on-surface bg-surface-container-lowest hover:bg-surface-container transition-colors rounded-lg border border-outline-variant/50 shadow-sm"
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => onOpenAuth("register")}
            className="inline-flex items-center justify-center gap-space-xs px-space-md h-9 text-body-sm font-body-sm font-medium text-on-primary bg-primary-container hover:bg-primary shadow-sm transition-all rounded-lg"
          >
            <span>Get Started Free</span>
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-space-2xl pb-space-xl overflow-hidden px-gutter-desktop">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[700px] h-[360px] bg-gradient-to-tr from-primary-fixed/40 via-secondary-container/20 to-transparent blur-3xl -z-10 pointer-events-none"></div>
        <div className="max-w-4xl mx-auto flex flex-col items-center text-center">
          {/* Eyebrow Tag */}
          <div className="inline-flex items-center gap-space-xs px-space-sm py-1 bg-surface-container-low border border-surface-container-highest rounded-full shadow-sm mb-space-base">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            <span className="font-label-sm text-label-sm text-primary uppercase font-medium">
              The 1-4-7 Cognitive Retention System
            </span>
          </div>

          {/* Main Headline */}
          <h1 className="font-headline-xl text-4xl sm:text-5xl lg:text-6xl text-on-surface tracking-tight font-bold max-w-3xl mb-space-md leading-tight">
             Built for serious engineers.  Built for serious engineers.
          </h1>

          {/* Subheadline */}
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mb-space-xl text-base sm:text-lg">
            Stop forgetting algorithms, system designs, and core CS fundamentals. Revise147 combines automated 1-4-7 spaced repetition intervals with a daily execution backlog so you master high-entropy technical subjects without burnout.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-space-md w-full sm:w-auto">
            <button
              type="button"
              onClick={() => onOpenAuth("register")}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-space-xs px-space-xl h-12 bg-primary hover:bg-primary-container text-on-primary font-body-md font-medium rounded-xl shadow-md transition-all text-body-md"
            >
              <span>Create Free Account</span>
              <span className="material-symbols-outlined text-[18px]">bolt</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth("login")}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-space-xs px-space-lg h-12 bg-surface-container-lowest hover:bg-surface-container-low border border-outline-variant/60 text-on-surface font-body-md font-medium rounded-xl transition-colors text-body-md"
            >
              <span className="material-symbols-outlined text-[18px] text-on-surface-variant">play_circle</span>
              <span>Sign In to Workspace</span>
            </button>
          </div>

          {/* Trust Bar */}
          <div className="pt-space-2xl flex flex-col items-center gap-space-sm w-full">
            <p className="font-label-xs text-label-xs uppercase tracking-widest text-outline">
              Trusted by engineers mastering L5/L6 bar-raisers & competitive exams
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-space-xl gap-y-space-sm opacity-70 text-on-surface-variant font-label-md text-label-md">
              <span className="flex items-center gap-1 font-semibold tracking-tight"><span class="material-symbols-outlined text-[18px]">school</span>STANFORD CS</span>
              <span className="flex items-center gap-1 font-semibold tracking-tight"><span class="material-symbols-outlined text-[18px]">code_blocks</span>DATADOG</span>
              <span className="flex items-center gap-1 font-semibold tracking-tight"><span class="material-symbols-outlined text-[18px]">terminal</span>STRIPE</span>
              <span className="flex items-center gap-1 font-semibold tracking-tight"><span class="material-symbols-outlined text-[18px]">hub</span>CMU SYS</span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Browser Preview */}
      <section className="max-w-[1280px] mx-auto px-gutter-desktop pb-space-2xl w-full">
        <div className="relative rounded-2xl bg-surface-container-lowest border border-outline-variant/60 shadow-2xl overflow-hidden">
          {/* Browser Chrome Header */}
          <div className="flex items-center justify-between px-space-base py-space-sm bg-surface-container-low border-b border-surface-container-highest text-on-surface-variant">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-error/70 inline-block"></span>
              <span className="w-3 h-3 rounded-full bg-outline-variant inline-block"></span>
              <span className="w-3 h-3 rounded-full bg-secondary-fixed-dim inline-block"></span>
              <span className="ml-space-sm font-label-xs text-label-xs text-outline font-mono">revise147.internal/dashboard/session-live</span>
            </div>
            <div className="flex items-center gap-space-xs text-label-xs font-label-xs">
              <span className="inline-block w-2 h-2 rounded-full bg-secondary"></span>
              <span className="text-secondary font-medium">1-4-7 Spaced Repetition Loop Active</span>
            </div>
          </div>

          {/* Inner Content Preview */}
          <div className="p-space-lg sm:p-space-xl bg-surface">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
              <div className="lg:col-span-8 flex flex-col gap-space-md">
                <div className="bg-surface-container-lowest p-space-lg rounded-xl border border-surface-container-highest shadow-sm">
                  <div className="flex items-center justify-between mb-space-sm">
                    <div>
                      <span className="font-label-xs text-label-xs uppercase tracking-wider text-primary font-semibold">Active Revision Session</span>
                      <h3 className="font-headline-md text-headline-md text-on-surface font-bold mt-0.5">Binary Search Tree Invariants & Rotation</h3>
                    </div>
                    <span className="px-space-sm py-1 bg-primary-fixed text-on-primary-fixed-variant rounded-full text-label-xs font-semibold">Day 4 Interval</span>
                  </div>
                  <p className="font-body-md text-on-surface-variant mb-space-md">
                    Target memory decay window reached. Perform active recall on self-balancing BST tree rotations before completing day schedule.
                  </p>
                  <div className="flex items-center justify-between pt-space-xs border-t border-surface-container-highest">
                    <span className="font-label-xs text-label-xs text-outline font-mono">INTERVALS: Day 1 ✓ | Day 4 Due Today | Day 7 Upcoming</span>
                    <button type="button" onClick={() => onOpenAuth("register")} className="h-8 px-space-md bg-primary text-on-primary rounded-lg text-body-sm font-medium hover:bg-primary-container transition-colors">
                      Start Active Recall Drill →
                    </button>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-4 flex flex-col gap-space-md">
                <div className="bg-surface-container-lowest p-space-md rounded-xl border border-surface-container-highest shadow-sm flex flex-col justify-between">
                  <span className="font-label-xs text-label-xs uppercase tracking-wider text-outline font-semibold">System Retention Velocity</span>
                  <div className="flex items-baseline justify-between my-space-xs">
                    <span className="font-headline-xl text-headline-xl font-bold text-primary">94.2%</span>
                    <span className="font-label-xs text-label-xs text-secondary font-semibold">↑ +4.8% recall</span>
                  </div>
                  <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden">
                    <div className="bg-primary h-full w-[94%] rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Methodology Section */}
      <section id="methodology" className="py-space-2xl bg-surface-container-lowest border-y border-surface-container-highest">
        <div className="max-w-[1280px] mx-auto px-gutter-desktop">
          <div className="text-center max-w-2xl mx-auto mb-space-2xl">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-semibold">Scientific Cognitive Decay Curve</span>
            <h2 className="font-headline-xl text-headline-xl text-on-surface font-bold tracking-tight mt-space-xs">
              Why the 1-4-7 interval protocol works
            </h2>
            <p className="font-body-md text-on-surface-variant mt-space-xs">
              Human memory decays logarithmically. By reviewing target concepts at precisely 24 hours, 4 days, and 7 days, memory consolidation shifts key technical facts into long-term recall.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-space-lg">
            {/* Step 1 */}
            <div className="bg-surface p-space-lg rounded-2xl border border-surface-container-highest flex flex-col gap-space-sm">
              <div className="w-12 h-12 rounded-xl bg-primary-fixed flex items-center justify-center text-primary font-bold text-headline-md">
                1
              </div>
              <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">Day 1: Initial Recall Drill</h3>
              <p className="font-body-md text-on-surface-variant">
                Within 24 hours of first learning a concept, complete your first active recall session to interrupt immediate memory decay.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-surface p-space-lg rounded-2xl border border-surface-container-highest flex flex-col gap-space-sm">
              <div className="w-12 h-12 rounded-xl bg-secondary-container flex items-center justify-center text-secondary font-bold text-headline-md">
                4
              </div>
              <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">Day 4: Structural Reinforcement</h3>
              <p className="font-body-md text-on-surface-variant">
                Re-test your understanding 4 days later when memory retrieval requires effort. This deliberate effort locks in deeper comprehension.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-surface p-space-lg rounded-2xl border border-surface-container-highest flex flex-col gap-space-sm">
              <div className="w-12 h-12 rounded-xl bg-tertiary-fixed flex items-center justify-center text-tertiary font-bold text-headline-md">
                7
              </div>
              <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">Day 7: Invariant Mastery</h3>
              <p className="font-body-md text-on-surface-variant">
                Final interval verification at day 7 cements long-term memory retrieval, ensuring rapid recall during interviews and production debugging.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <footer id="cta" className="py-space-2xl bg-surface text-center border-t border-surface-container-highest">
        <div className="max-w-3xl mx-auto px-gutter-desktop flex flex-col items-center gap-space-md">
          <h2 className="font-headline-xl text-headline-xl font-bold text-on-surface">
            Ready to master your revision workflow?
          </h2>
          <p className="font-body-lg text-on-surface-variant">
            Join thousands of engineers keeping their algorithms, systems knowledge, and core topics sharp every day.
          </p>
          <button
            type="button"
            onClick={() => onOpenAuth("register")}
            className="h-12 px-space-2xl bg-primary text-on-primary font-body-md font-medium rounded-xl shadow-lg hover:bg-primary-container transition-all flex items-center gap-space-xs text-body-md"
          >
            <span>Create Free Account Now</span>
            <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
          </button>
          <p className="font-label-xs text-label-xs text-outline mt-space-sm">
            © 2026 Revise147. All rights reserved. Spaced repetition engine for high-entropy curriculums.
          </p>
        </div>
      </footer>
    </div>
  );
}
