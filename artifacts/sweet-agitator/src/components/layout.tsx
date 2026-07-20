import { ReactNode } from "react";
import { Navbar } from "./navbar";
import { Footer } from "./footer";
import { CartDrawer } from "./cart-drawer";
import { AnnouncementBar, Marquee } from "./marquee";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col relative selection:bg-primary selection:text-white">
      <div className="noise-overlay pointer-events-none"></div>
      <AnnouncementBar />
      <Navbar />
      <CartDrawer />
      <main className="flex-1 flex flex-col">{children}</main>
      <Footer />
    </div>
  );
}
