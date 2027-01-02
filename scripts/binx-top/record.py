"""Records what the real `binx top` shows, second by second, for the console on the home page.

In this folder, with `binx` in the PATH:
  for p in cafe pay visitors; do binx build $p.bx -o $p; done
  python3 record.py 600

The shop, its visitors and `binx top` start together, so the recording begins at the shop's
first second. The first minute goes to src/components/home/top-start.json, and what comes
after it to public/binx-top.json, which the page asks for later. Both keep only the lines
that changed since the second before."""
import fcntl, json, os, pty, select, signal, struct, subprocess, sys, termios, time

ROWS, COLS, SECONDS = 36, 96, int(sys.argv[1])
SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../..")
env = dict(os.environ, BINX_NO_UPDATE_CHECK="1")
running = []


def start(*words):
    log = open(f"log-{os.path.basename(words[0])}.txt", "w")
    running.append(subprocess.Popen(words, stdout=log, stderr=subprocess.STDOUT, env=env))
    return running[-1]


try:
    start("./pay", "11000", "24500")  # says nothing between these two moments (ms)
    time.sleep(0.3)
    cafe = start("./cafe")
    start("./visitors", "16000", "19000")  # one in 240 opens a page that crashes, between these
    time.sleep(0.15)
    pid, fd = pty.fork()
    if pid == 0:
        os.execvpe("binx", ["binx", "top", str(cafe.pid)], env)
    fcntl.ioctl(fd, termios.TIOCSWINSZ, struct.pack("HHHH", ROWS, COLS, 0, 0))
    out, end = b"", time.time() + SECONDS
    while time.time() < end:
        if select.select([fd], [], [], 0.2)[0]:
            out += os.read(fd, 65536)
    os.kill(pid, signal.SIGINT)
    os.waitpid(pid, 0)
finally:
    for p in running:
        p.kill()

shown = out.decode().split("\x1b[H\x1b[2J")
print("before the first screen:", repr(shown[0][:200]))
frames = [[l.rstrip() for l in f.replace("\r\n", "\n").rstrip("\n").split("\n")] for f in shown[1:-1]]
changes, before = [], []
for f in frames:
    size = max(len(f), len(before))
    line = lambda ls, i: ls[i] if i < len(ls) else ""
    changes.append([[i, line(f, i)] for i in range(size) if line(f, i) != line(before, i)])
    before = f
for name, part in (("src/components/home/top-start.json", changes[:60]), ("public/binx-top.json", changes[60:])):
    with open(os.path.join(SITE, name), "w") as o:
        json.dump(part, o, ensure_ascii=False, separators=(",", ":"))
print(len(frames), "seconds; at most", max(map(len, frames)), "lines,", max(len(l) for f in frames for l in f), "letters")
print("\n".join(frames[0]))
