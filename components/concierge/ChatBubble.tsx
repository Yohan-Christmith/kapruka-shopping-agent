import { motion } from "framer-motion";
import { AgentAvatar } from "./AgentAvatar";

interface Props {
  role: "user" | "assistant";
  text: string;
}

export function ChatBubble({ role, text }: Props) {
  const isUser = role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, x: isUser ? 24 : -24, scale: 0.88 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{
        type: "spring",
        stiffness: 280,
        damping: 24,
      }}
      className={`flex gap-2 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      {!isUser && <AgentAvatar size={28} />}
      <div
        className={`max-w-[85%] px-4 py-2.5 text-sm leading-relaxed shadow-sm transition-shadow hover:shadow-md ${
          isUser
            ? "rounded-2xl rounded-br-md bg-kapruka-purple text-white"
            : "rounded-2xl rounded-bl-md bg-white/90 text-kapruka-ink border border-kapruka-line/40 backdrop-blur-sm"
        }`}
      >
        {text}
      </div>
    </motion.div>
  );
}

