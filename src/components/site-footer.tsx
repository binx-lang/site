import { FooterLinks } from "@/components/footer-links";
import { Logo } from "@/components/logo";

export function SiteFooter() {
  return (
    <footer className="border-t print:hidden">
      <div className="text-muted-foreground mx-auto flex w-full max-w-[90rem] flex-col gap-6 px-(--page-pad) py-10 text-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Logo className="text-foreground" />
          <span>Joyful to write. Fast on small machines.</span>
          <a href="/llms.txt" className="hover:text-foreground underline-offset-2 hover:underline" title="How to write BinX, for AI assistants">
            For AI assistants
          </a>
        </div>
        <FooterLinks />
      </div>
    </footer>
  );
}
