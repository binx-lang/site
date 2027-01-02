# BinX 0.1 is here

The first version is out: what's in it, what to expect from it, and how you can help.

BinX is a language that's a pleasure to write, with the power to run millions of processes in very little memory. From today you can install it, build something with it, and tell us what happened.

## What it looks like

Three orders, each handled by a process of its own:

```binx
fn order(id: Int, done: Channel[String]) {
  done.send("order {id} packed")
}

fn main() {
  let done: Channel[String] = channel()
  for id in 1..4 {
    spawn order(id, done)
  }
  for _ in 1..4 {
    print(done.receive() ?? "nobody left")
  }
}
```

They work at the same time, so they answer in whatever order they finish. Nothing is shared between them, and when one fails, the others go on.

## What's in the box

- **A compiler** that makes native programs for Macs with Apple Silicon and for Linux.
- **A standard library** with a web server, HTTPS, SQLite, JSON and exact decimals.
- **The tools**: tests with coverage, a formatter, and a language server for your editor.
- **[Packages](https://binx-lang.org/packages)** for databases, queues, mail, files and more.

## What to expect

BinX is young. We test it hard, on three systems, and every mistake we repair leaves a test behind, so that it doesn't come back. You'll still find some that we didn't.

Some features may change before version 1.0. When one does, [the changelog](https://binx-lang.org/changelog) says so, and what to write instead.

## How you can help

Try it on something small, and [tell us what broke](https://github.com/binx-lang/compiler/issues), what confused you, or what you missed. A few lines that show the problem are worth more than a long report.

```sh
curl -fsSL https://binx-lang.org/install.sh | sh
```

You can also try it [in your browser](https://binx-lang.org/playground), with nothing to install.
