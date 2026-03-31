const navLinks = [
  { label: "Inicio", href: "/" },
  { label: "Mercados", href: "/categoria/acoes" },
  { label: "Cripto", href: "/categoria/cripto" },
  { label: "Commodities", href: "/categoria/commodities" },
  { label: "Geopolitica", href: "/categoria/geopolitica" },
];

export default function Header() {
  return (
    <header className="border-b border-white/10 bg-[#0f1117]">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-10">
          <a href="/" className="flex items-center gap-2 text-lg font-semibold text-white">
            <span className="h-2.5 w-2.5 rounded-full bg-[#3b82f6]" />
            <span>FinPulse</span>
          </a>

          <nav className="hidden flex-wrap items-center gap-6 text-sm text-gray-300 md:flex">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="transition-colors hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="w-full lg:max-w-sm">
          <input
            type="search"
            placeholder="Buscar noticias, ativos ou temas"
            className="w-full rounded-md border border-white/10 bg-white/5 px-4 py-2 text-sm text-white outline-none placeholder:text-gray-500 focus:border-[#3b82f6]"
          />
        </div>

        <nav className="flex flex-wrap items-center gap-4 text-sm text-gray-300 md:hidden">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="transition-colors hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
