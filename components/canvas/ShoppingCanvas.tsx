"use client";

import { motion, AnimatePresence } from "framer-motion";
import { GenerativeRenderer } from "@/components/generative/GenerativeRenderer";
import type { CanvasPayload } from "@/types/generative-ui";

interface Props {
  payload: CanvasPayload | null;
  onPrompt: (text: string) => void;
  showWelcome: boolean;
  onDismissWelcome: () => void;
}

export function ShoppingCanvas(props: Props) {
  const viewKey = props.showWelcome ? "welcome" : props.payload?.type ?? "empty";

  return (
    <main className="relative order-1 min-h-0 flex-1 overflow-y-auto bg-kapruka-purple-soft/50 md:order-2 overflow-x-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={viewKey}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="h-full w-full"
        >
          <GenerativeRenderer {...props} />
        </motion.div>
      </AnimatePresence>
    </main>
  );
}

