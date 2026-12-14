import { DocsSidebar, type SidebarGroup } from "@/components/docs/docs-sidebar";
import { MobileDocsNav } from "@/components/docs/mobile-docs-nav";
import { docs, searchIndex } from "@/lib/content";

export default async function DocsLayout({ children }: { children: React.ReactNode }) {
  const all = await docs();
  const groups: SidebarGroup[] = [];
  for (const d of all) {
    let g = groups.find((x) => x.title === d.group);
    if (!g) groups.push((g = { title: d.group, pages: [] }));
    g.pages.push({ href: `/docs/${d.slug}`, title: d.doc.title });
  }
  const index = await searchIndex();
  return (
    <div className="mx-auto flex w-full max-w-[90rem] flex-1 gap-10 px-4 sm:px-6">
      <aside className="hidden w-64 shrink-0 lg:block print:hidden">
        <div className="sticky top-14 max-h-[calc(100svh-3.5rem)] overflow-y-auto py-8 pe-2">
          <DocsSidebar groups={groups} index={index} />
        </div>
      </aside>
      <main id="main" className="min-w-0 flex-1 py-8 sm:py-10">
        <MobileDocsNav groups={groups} index={index} />
        {children}
      </main>
    </div>
  );
}
