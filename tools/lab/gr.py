import math
B='shadow shoved rhythm far open heavy calm landhit'.split();R=[]
for l in open('g0').readlines()+open('g1').readlines():
    x=[float(a) for a in l.split()];W,v,K,F=map(int,x[:4]);ra,gr,pl,c5g,c5p,c10g,c10p,es,ch,mx,al=x[4:]
    f=lambda a,h:a/(a+h)
    s=[f(math.log2(max(1.01,gr/ra)),.7),f(math.log2(max(1.01,pl/gr)),.4),f(c5p,5),f(c10p,1.5),f(es,1.5),f(ch,.5),min(1,gr/90)*min(1,400/gr)]
    R.append((math.exp(sum(math.log(max(.01,a)) for a in s)/7),W,v,K,F,x[4:]))
R.sort(key=lambda r:-r[0])
V=['walk','dash','push']
for r in R[:16]:print(f"{r[0]:.3f} {r[1]}x{r[1]} {V[r[2]]} K{r[3]} {'+'.join(b for i,b in enumerate(B) if r[4]>>i&1):45}",*r[5])
D={r[1:5]:r[0] for r in R}
print('what each piece adds, when everything else is the same (all / among best tenth)')
top=set(r[1:5] for r in R[:len(R)//10])
for i,b in enumerate(B):
    d=[(D[k[:3]+(k[3]|1<<i,)]-D[k[:3]+(k[3]&~(1<<i),)],k) for k in D if k[3]>>i&1 and k[:3]+(k[3]&~(1<<i),) in D]
    t=[x for x,k in d if k in top or k[:3]+(k[3]&~(1<<i),) in top]
    print(f"{b:8} {sum(x for x,_ in d)/len(d):+.3f} {sum(t)/max(1,len(t)):+.3f}")
for v in range(3):print(V[v],round(sum(r[0] for r in R if r[2]==v)/sum(r[2]==v for r in R),3),end=' ')
