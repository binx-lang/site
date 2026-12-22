import { FooterLinks } from "@/components/footer-links";
import { Logo } from "@/components/logo";

export function SiteFooter() {
  return (
    <footer className="border-t print:hidden">
      <div className="text-muted-foreground mx-auto flex w-full max-w-[90rem] flex-col gap-6 px-(--page-pad) py-10 text-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Logo className="text-foreground" />
          <span>Joyful to write. Fast on small machines.</span>
        </div>
        <FooterLinks />
      </div>
    </footer>
  );
}
