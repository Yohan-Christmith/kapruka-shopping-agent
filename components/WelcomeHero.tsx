"use client";

import { useSession } from "@/components/context/SessionContext";
import { labels } from "@/lib/sinhala";
import { ThreeWelcome } from "@/components/canvas/ThreeWelcome";

interface Props {
  onPrompt: (text: string) => void;
  onDismiss: () => void;
}

const OCCASIONS = [
  "Birthday gifts under Rs.5000",
  "Avurudu hampers",
  "Fresh flowers Colombo",
  "Vesak lanterns & gifts",
];

export function WelcomeHero({ onPrompt, onDismiss }: Props) {
  const { session } = useSession();
  const t = labels[session.language];

  return (
    <div className="relative flex h-full flex-col items-center justify-center bg-gradient-hero p-8 text-center text-white overflow-hidden">
      {/* 3D Interactive Canvas Background */}
      <ThreeWelcome />

      {/* Foreground Content */}
      <div className="relative z-10 flex flex-col items-center justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://www.kapruka.com/static/image/logo.jpg"
          alt="Kapruka"
          className="mb-6 h-10 w-auto rounded-lg bg-white p-2 shadow-lg transition-transform hover:scale-105"
        />
        <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-white via-kapruka-gold to-white bg-clip-text text-transparent drop-shadow-md">
          Kavya
        </h1>
        <p className="mt-2 text-sm font-semibold tracking-wider uppercase text-kapruka-gold drop-shadow-sm">
          {t.aiBadge}
        </p>
        <p className="mt-4 max-w-md text-lg font-light leading-relaxed text-white/90 drop-shadow-sm">
          {t.welcome}
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3 max-w-lg">
          {OCCASIONS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => {
                onDismiss();
                onPrompt(chip);
              }}
              className="rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-medium backdrop-blur-md transition-all duration-300 hover:border-kapruka-gold hover:bg-kapruka-gold hover:text-kapruka-purple-deep hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
            >
              {chip}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="mt-8 text-sm text-white/60 hover:text-white transition-colors underline underline-offset-4 cursor-pointer"
        >
          Skip intro
        </button>
      </div>
    </div>
  );
}

