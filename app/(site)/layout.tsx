import { barlow } from "@/app/polices";
import { Header } from "@/components/Header";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${barlow.variable} contents`}>
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-8 pb-16">{children}</main>
    </div>
  );
}
