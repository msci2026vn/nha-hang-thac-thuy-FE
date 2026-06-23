import { createFileRoute, redirect } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import { DashboardSummaryCard } from "@/features/dashboard/components/dashboard-summary-card";
import { EventsFeed } from "@/features/dashboard/components/events-feed";
import { authClient } from "@/lib/auth-client";

export const Route = createFileRoute("/dashboard")({
  // Protected route: re-check the session (authoritative) before entering.
  // Without BE, getSession rejects → treated as unauthenticated → /login.
  beforeLoad: async ({ location }) => {
    const { data } = await authClient.getSession().catch(() => ({ data: null }));
    if (!data) {
      throw redirect({ to: "/login", search: { redirect: location.href } });
    }
  },
  component: DashboardPage,
});

function DashboardPage() {
  const { user } = useCurrentUser();
  const { t } = useTranslation("dashboard");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-semibold text-2xl">{t("title")}</h1>
        <p className="text-muted-foreground">
          {t("protectedNote")} <code>/login</code>
          {user ? t("greeting", { name: user.name ?? user.email }) : t("noUser")}
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <DashboardSummaryCard />
        <EventsFeed />
      </div>
    </div>
  );
}
