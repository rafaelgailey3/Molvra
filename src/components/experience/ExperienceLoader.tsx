"use client";

import dynamic from "next/dynamic";

/**
 * Client-only entry: the WebGL experience is dynamically imported with SSR
 * disabled so three.js never runs on the server and the initial HTML stays
 * light. The placeholder mirrors the loader background to avoid any flash.
 */
const MolvraExperience = dynamic(() => import("./MolvraExperience"), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen bg-nearblack" aria-hidden="true" />
  ),
});

export default function ExperienceLoader() {
  return <MolvraExperience />;
}
