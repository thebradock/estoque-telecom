"use client";

export async function login(email, senha) {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, senha }),
  });

  let data = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(data?.erro || "Nao foi possivel fazer login.");
  }

  localStorage.setItem("token", data.token);
  localStorage.setItem("usuario", JSON.stringify(data.usuario));

  return data;
}

export function logout(destino = "/login") {
  localStorage.removeItem("token");
  localStorage.removeItem("usuario");
  window.location.href = destino;
}

export function getToken() {
  return localStorage.getItem("token");
}

export function getUsuario() {
  const usuario = localStorage.getItem("usuario");
  return usuario ? JSON.parse(usuario) : null;
}

export function estaAutenticado() {
  return getToken() !== null;
}
