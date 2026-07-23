import ExperienceLoader from "@/components/experience/ExperienceLoader";
import MolvraLogo from "@/components/experience/MolvraLogo";

export default function Home() {
  return (
    <main id="top">
      <h1 className="sr-only">
        MOLVRA — Made to fit your game. A performance soccer cleat with
        localized heat-moldable fit zones, a stable soleplate platform, and
        a personalized comfort system.
      </h1>

      <ExperienceLoader />

      {/* Technology ---------------------------------------------------- */}
      <section
        id="technology"
        aria-labelledby="technology-heading"
        className="relative z-10 border-t border-graphite bg-nearblack px-6 py-24"
      >
        <div className="mx-auto max-w-5xl">
          <p className="section-kicker">Technology</p>
          <h2 id="technology-heading" className="section-headline max-w-2xl">
            Three ideas. One boot.
          </h2>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            <div className="value-card">
              <h3>Localized moldability</h3>
              <p>
                Only targeted fit zones adapt to the athlete. A
                thermoformable TPU layer inside the heel and quarter softens
                during fitting, then holds the player&apos;s shape.
              </p>
            </div>
            <div className="value-card">
              <h3>Stable performance platform</h3>
              <p>
                The soleplate and studs preserve structural consistency.
                Nothing below the Strobel board ever changes shape.
              </p>
            </div>
            <div className="value-card">
              <h3>Personalized comfort system</h3>
              <p>
                The removable footbed manages fit and pressure zones —
                OrthoLite cushioning with PORON pads placed per player.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Story ---------------------------------------------------------- */}
      <section
        id="story"
        aria-labelledby="story-heading"
        className="relative z-10 border-t border-graphite bg-nearblack px-6 py-24"
      >
        <div className="mx-auto max-w-5xl">
          <p className="section-kicker">Why Molvra</p>
          <h2 id="story-heading" className="section-headline max-w-2xl">
            The boot should adapt. Not the athlete.
          </h2>
          <p className="story-copy">
            Everyone knows the distraction of a shoe that pinches, slips, or
            never feels truly theirs. MOLVRA was created to make personalized
            athletic comfort more accessible, using targeted moldable zones
            that adapt around the athlete while preserving the stability the
            game demands.
          </p>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            <div className="value-card">
              <h3>Comfort first</h3>
              <p>We begin with the athlete&apos;s real experience.</p>
            </div>
            <div className="value-card">
              <h3>Accessible performance</h3>
              <p>Personalized fit should not be reserved for professionals.</p>
            </div>
            <div className="value-card">
              <h3>Purposeful innovation</h3>
              <p>Every material must solve a genuine problem.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Investor pitch ------------------------------------------------ */}
      <section
        id="investor"
        aria-labelledby="investor-heading"
        className="relative z-10 border-t border-graphite bg-nearblack px-6 py-24"
      >
        <div className="mx-auto max-w-5xl">
          <p className="section-kicker">For partners &amp; investors</p>
          <h2 id="investor-heading" className="section-headline max-w-2xl">
            A cleat that is fitted, not just sized.
          </h2>
          <dl className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div className="investor-card">
              <dt>Product concept</dt>
              <dd>
                A performance soccer cleat with localized thermoformable fit
                zones, a removable comfort footbed, and a fully stable
                soleplate platform.
              </dd>
            </div>
            <div className="investor-card">
              <dt>Target customer</dt>
              <dd>
                Serious amateur and academy players who train several times a
                week, sit between standard sizes, and tolerate heel slip or
                pressure points today.
              </dd>
            </div>
            <div className="investor-card">
              <dt>Core differentiation</dt>
              <dd>
                Personalization lives in the fit layers only. The heel
                counter, soleplate and studs never mold — comfort adapts,
                performance geometry does not.
              </dd>
            </div>
            <div className="investor-card">
              <dt>Prototype stage</dt>
              <dd>
                Concept-prototype development: material system defined,
                fitting protocol drafted, first wear-test round in
                preparation.
              </dd>
            </div>
            <div className="investor-card sm:col-span-2 lg:col-span-2">
              <dt>Presentation &amp; contact</dt>
              <dd className="flex flex-wrap items-center justify-between gap-4">
                <span>
                  Request the concept deck and fitting-protocol overview.
                </span>
                <a href="mailto:hello@molvra.example" className="molvra-cta">
                  Request the deck
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Footer -------------------------------------------------------- */}
      <footer className="relative z-10 border-t border-graphite bg-nearblack px-6 py-12">
        <div className="mx-auto flex max-w-5xl flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <MolvraLogo className="text-sm text-ivory" />
            <p className="mt-3 max-w-md text-xs leading-relaxed text-silver/70">
              Materials, construction, and performance specifications shown
              are part of the MOLVRA development concept and remain subject
              to prototype validation.
            </p>
          </div>
          <p className="text-xs text-silver/50">
            © {new Date().getFullYear()} MOLVRA. Made to fit your game.
          </p>
        </div>
      </footer>
    </main>
  );
}
