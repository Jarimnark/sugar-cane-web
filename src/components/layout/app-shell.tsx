import type { ReactNode } from "react";
import { serverApi } from "@/lib/api";
import type { User } from "@/types/api";
import { AppFrame } from "./app-frame";
import { Footer } from "./footer";
import { Header } from "./header";
import { TabBar } from "./tab-bar";

async function currentUser(): Promise<User | null> {
  try {
    return await serverApi.getSession();
  } catch {
    return null;
  }
}

/** Header, main, footer and tab bar; the session is read on the server so the header never flickers. */
export async function AppShell({ children, hideLogin }: { children: ReactNode; hideLogin?: boolean }) {
  const user = await currentUser();
  return (
    <AppFrame>
      <Header user={user} hideLogin={hideLogin} />
      <main className="hb-main" id="main">
        <div className="hb-wrap">{children}</div>
      </main>
      <Footer />
      <TabBar />
    </AppFrame>
  );
}
