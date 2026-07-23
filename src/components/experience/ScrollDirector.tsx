"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { STAGE_COUNT } from "@/data/scrollStages";
import { useExperienceStore } from "@/store/experienceStore";

/**
 * The master scroll scrub. A GSAP timeline is bound to the pinned story
 * wrapper; scrolling scrubs a single progress value that every scene
 * system (camera, explode, molding, labels) derives from. No scroll
 * hijacking — the page scrolls natively.
 *
 * With reduced motion, scrubbing is replaced by discrete stage switches
 * driven by an IntersectionObserver over per-stage sentinels.
 */
export default function ScrollDirector({ storyId }: { storyId: string }) {
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);

  useEffect(() => {
    if (reducedMotion) return;
    gsap.registerPlugin(ScrollTrigger);
    const proxy = { p: 0 };
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: `#${storyId}`,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.5,
      },
    });
    tl.to(proxy, {
      p: 1,
      ease: "none",
      duration: 1,
      onUpdate: () => useExperienceStore.getState().setStoryProgress(proxy.p),
    });
    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, [reducedMotion, storyId]);

  useEffect(() => {
    if (!reducedMotion) return;
    const sentinels = Array.from(
      document.querySelectorAll<HTMLElement>("[data-stage-sentinel]"),
    );
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const idx = Number(
            (entry.target as HTMLElement).dataset.stageSentinel,
          );
          if (Number.isFinite(idx)) {
            useExperienceStore
              .getState()
              .setStoryProgress((idx + 0.6) / STAGE_COUNT);
          }
        }
      },
      { threshold: 0.45 },
    );
    sentinels.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [reducedMotion]);

  return null;
}
