import type { Metadata } from "next";

import { CatRoom } from "@/components/cat/cat-room";

export const metadata: Metadata = {
  title: "Binx",
  description: "A black cat lives on this page. You may look.",
};

export default function CatPage() {
  return <CatRoom />;
}
