"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

const ThemeContext = createContext({
  tema: "claro",
  alternarTema: () => {},
});

function aplicarTemaNoDocumento(tema) {
  if (typeof document === "undefined") {
    return;
  }

  document.documentElement.classList.toggle("dark", tema === "escuro");
}

export function ThemeProvider({ children }) {
  const [tema, setTema] = useState(() => {
    if (typeof window === "undefined") {
      return "claro";
    }

    return window.localStorage.getItem("tema") === "escuro" ? "escuro" : "claro";
  });

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem("tema", tema);
    aplicarTemaNoDocumento(tema);
  }, [tema]);

  const value = useMemo(
    () => ({
      tema,
      alternarTema: () => {
        setTema((current) => (current === "claro" ? "escuro" : "claro"));
      },
    }),
    [tema]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
