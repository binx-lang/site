import { ArrowRight, Box, Clock, Globe, Network, PackagePlus, Braces } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { highlight } from "@/lib/markdown";

export const metadata: Metadata = { title: "Packages", description: "The BinX standard library, and packages from the community." };

const STD = [
  {
    name: "http",
    icon: Globe,
    text: "An HTTP/1.1 server. Every connection is its own process; malformed or oversized requests are refused.",
    use: `import http

fn route(req: http.Request) -> http.Response
  http.text("Hello, {req.path}")
end

fn main()
  http.serve(8080, route)
end`,
  },
  {
    name: "json",
    icon: Braces,
    text: "JSON encoding and decoding for your own types, with the code generated at compile time for each type.",
    use: `import json

type User
  name: String
  age: Int
end

fn main()
  print(json.encode(User(name: "Ana", age: 31)))
end`,
  },
  {
    name: "net",
    icon: Network,
    text: "TCP: listen, accept, read, write and close. Anything that can fail returns an optional.",
    use: `import net

fn handle(conn: net.Conn)
  conn.write("hi")
  conn.close()
end

fn main()
  match net.listen(9000)
    none -> print("port 9000 is taken")
    some(server) ->
      while true
        match server.accept()
          some(conn) -> spawn handle(conn)
          none -> continue
        end
      end
  end
end`,
  },
  {
    name: "time",
    icon: Clock,
    text: "Clocks and waiting. time.sleep pauses only the calling process; the others keep running.",
    use: `import time

fn main()
  let start = time.now_ms()
  time.sleep(100)
  print("waited {time.now_ms() - start} ms")
end`,
  },
];

export default async function PackagesPage() {
  const samples = await Promise.all(STD.map((m) => highlight(m.use)));
  const addCmd = await highlight(`binx add github.com/someone/money@1.2\nbinx update\nbinx remove money`, "sh");
  return (
    <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
      <p className="text-muted-foreground text-sm">Project</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Packages</h1>
      <p className="text-muted-foreground mt-4 max-w-2xl text-lg leading-8">
        BinX keeps its core small: general building blocks live in the standard library, and anything specialized, such as DNA analysis, COBOL records or a
        database driver, is a package you import. Only what your program uses ends up in the binary.
      </p>

      <h2 className="mt-14 text-xl font-semibold">Standard library</h2>
      <p className="text-muted-foreground mt-2 text-sm">Ships with BinX. Nothing to install: just <code className="font-mono">import</code> it.</p>
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        {STD.map((m, i) => (
          <section key={m.name} className="flex flex-col overflow-hidden rounded-2xl border">
            <div className="p-5">
              <div className="flex items-center gap-2.5">
                <m.icon className="text-brand size-4" />
                <h3 className="font-mono font-semibold">{m.name}</h3>
                <span className="text-muted-foreground ms-auto rounded-full border px-2 py-0.5 text-xs">built in</span>
              </div>
              <p className="text-muted-foreground mt-2 text-sm leading-6">{m.text}</p>
            </div>
            <div
              className="bg-code mt-auto overflow-x-auto border-t px-5 py-4 font-mono text-[12.5px] leading-6 [&_pre]:!bg-transparent"
              dangerouslySetInnerHTML={{ __html: samples[i] }}
            />
          </section>
        ))}
      </div>
      <Link href="/docs/stdlib" className="text-brand mt-5 inline-flex items-center gap-1 text-sm font-medium">
        Full standard library reference <ArrowRight className="size-4" />
      </Link>

      <h2 className="mt-16 text-xl font-semibold">Community packages</h2>
      <div className="mt-6 grid gap-8 rounded-2xl border border-dashed p-6 sm:p-8 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <PackagePlus className="text-brand size-5" />
            <p className="font-semibold">The package manager is coming next</p>
          </div>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            There are no community packages yet. When the package manager lands, packages come straight from git repositories, as in Go: a{" "}
            <code className="font-mono">binx.json</code> lists your dependencies and <code className="font-mono">binx.lock</code> pins exact versions and
            checksums. Every package will be listed here with its docs and versions.
          </p>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            <span className="text-foreground font-medium">Safer than npm or Composer:</span> packages can&apos;t declare their own system calls, so a package can
            only reach your computer through the standard library&apos;s checked doors.
          </p>
          <Link href="/roadmap" className="text-brand mt-4 inline-flex items-center gap-1 text-sm font-medium">
            See it on the roadmap <ArrowRight className="size-4" />
          </Link>
        </div>
        <div>
          <p className="text-muted-foreground mb-2 flex items-center gap-2 text-xs">
            <Box className="size-3.5" /> Planned commands
          </p>
          <div className="bg-code overflow-x-auto rounded-xl border px-5 py-4 font-mono text-[12.5px] leading-6 [&_pre]:!bg-transparent" dangerouslySetInnerHTML={{ __html: addCmd }} />
        </div>
      </div>
    </main>
  );
}
