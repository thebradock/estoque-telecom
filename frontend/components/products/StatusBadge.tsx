export default function StatusBadge({ critico }: { critico: boolean }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] ${
        critico ? "bg-[#f6c7ab] text-[#8a3411]" : "bg-[#d7ead5] text-[#27543a]"
      }`}
    >
      {critico ? "Critico" : "OK"}
    </span>
  );
}
