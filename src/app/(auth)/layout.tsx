import { AppShell } from "@/components/layout/app-shell";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <AppShell hideLogin>{children}</AppShell>;
}
