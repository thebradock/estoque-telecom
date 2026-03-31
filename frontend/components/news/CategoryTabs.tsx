import Link from "next/link";

const categories = [
  { label: "Todos", value: "todos" },
  { label: "Cripto", value: "cripto" },
  { label: "Acoes", value: "acoes" },
  { label: "Economia", value: "economia" },
  { label: "Commodities", value: "commodities" },
  { label: "Geopolitica", value: "geopolitica" },
];

interface CategoryTabsProps {
  activeCategory: string;
}

export default function CategoryTabs({ activeCategory }: CategoryTabsProps) {
  return (
    <div className="flex flex-wrap gap-3">
      {categories.map((category) => (
        <Link
          key={category.value}
          href={category.value === "todos" ? "/" : `/?categoria=${category.value}`}
          className={`rounded-full border px-4 py-2 text-sm transition-colors ${
            activeCategory === category.value
              ? "border-[#3b82f6] bg-[#3b82f6]/10 text-white"
              : "border-white/10 bg-white/[0.03] text-gray-300 hover:border-[#3b82f6] hover:text-white"
          }`}
        >
          {category.label}
        </Link>
      ))}
    </div>
  );
}
