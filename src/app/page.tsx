"use client";

import dynamic from "next/dynamic";

const FlowerScene = dynamic(
  () =>
    import("@/components/canvas/FlowerScene").then(
      (module) => module.default
    ),
  {
    ssr: false,
    loading: () => <p>Growing flower...</p>,
  }
);

export default function Home() {
  return (
    <main
      style={{
        width: "100%",
        height: "100dvh",
        background: "#000",
        overflow: "hidden",
      }}
    >
      <FlowerScene />
    </main>
  );
}