"use client";

import DealsReflow from "./DealsReflow";

/** Gallery demo. Owns the width; the table fills whatever it is given. */
export default function DealsReflowDemo() {
  return (
    <div className="w-full max-w-[860px]">
      <DealsReflow />
    </div>
  );
}
