import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { meOptions } from "@/features/home/api/home-api";
import { communesListOptions } from "@/features/plots/api/plots-api";
import { RegisterForm } from "@/features/plots/components/register-form";

export const Route = createFileRoute("/register")({ component: RegisterPage });

function RegisterPage() {
  const me = useQuery(meOptions());
  const communes = useQuery(communesListOptions());
  return (
    <RegisterForm communes={communes.data ?? []} defaultCommuneId={me.data?.communeId ?? null} />
  );
}
