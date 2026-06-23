import { Link, useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth-client";
import { useCurrentUser } from "../hooks/use-current-user";

export function UserMenu() {
  const { user, isPending } = useCurrentUser();
  const navigate = useNavigate();
  const { t } = useTranslation("common");

  if (isPending) {
    return <span className="text-sm text-muted-foreground">…</span>;
  }

  if (!user) {
    return (
      <Button asChild size="sm" variant="outline">
        <Link to="/login">{t("userMenu.login")}</Link>
      </Button>
    );
  }

  async function handleSignOut() {
    await signOut();
    await navigate({ to: "/" });
  }

  return (
    <div className="flex items-center gap-2">
      <span className="hidden text-sm sm:inline">{user.name ?? user.email}</span>
      <Button size="sm" variant="ghost" onClick={handleSignOut}>
        {t("userMenu.logout")}
      </Button>
    </div>
  );
}
