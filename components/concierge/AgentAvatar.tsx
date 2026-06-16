export function AgentAvatar({ size = 32 }: { size?: number }) {
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full bg-kapruka-purple text-white font-bold"
      style={{ width: size, height: size, fontSize: size * 0.45 }}
      aria-hidden
    >
      K
    </div>
  );
}
