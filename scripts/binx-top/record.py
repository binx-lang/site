# Records what the real `binx top` shows, second by second, for the console on the home page
# (src/components/home/top-frames.json). In this folder, with `binx` in the PATH:
#   for p in cafe pay visitors; do binx build $p.bx -o $p; done
#   python3 record.py 36 96 30
import os,pty,subprocess,sys,time,json,struct,fcntl,termios,select,signal
B='binx'; rows,cols,secs=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3])
env=dict(os.environ,BINX_NO_UPDATE_CHECK='1')
ps=[]
def go(*a): p=subprocess.Popen(a,stdout=open('log-'+os.path.basename(a[0])+'.txt','w'),stderr=subprocess.STDOUT,env=env); ps.append(p); return p
try:
    pay=go('./pay','12000','25500'); cafe=go('./cafe'); time.sleep(.5); go('./visitors','17000','20000'); time.sleep(8)
    pid,fd=pty.fork()
    if pid==0: os.execvpe(B,[B,'top',str(cafe.pid)],env)
    fcntl.ioctl(fd,termios.TIOCSWINSZ,struct.pack('HHHH',rows,cols,0,0))
    out=b''; end=time.time()+secs
    while time.time()<end:
        if select.select([fd],[],[],.2)[0]: out+=os.read(fd,65536)
    os.kill(pid,signal.SIGINT); os.waitpid(pid,0)
finally:
    for p in ps: p.kill()
fr=[f.replace('\r\n','\n').rstrip('\n') for f in out.decode().split('\x1b[H\x1b[2J')[1:]]
json.dump(fr,open('frames.json','w'),ensure_ascii=False)
print(len(fr),'frames; lines',[f.count('\n')+1 for f in fr],'widest',max(len(l) for f in fr for l in f.split('\n')))
for i in map(int,sys.argv[4:]): print('=====',i); print(fr[i])
