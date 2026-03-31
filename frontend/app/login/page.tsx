import LoginPageClient from "@/components/auth/LoginPageClient";

export default function LoginPage({
  searchParams,
}: {
  searchParams?: {
    sessao?: string;
  };
}) {
  return <LoginPageClient sessaoExpirada={searchParams?.sessao === "expirada"} />;
}
