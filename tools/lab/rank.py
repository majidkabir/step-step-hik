import math,collections
V='walk slide step place fling dash'.split();T=['hit-one','hit-around'];F='blast knock leap line'.split();D='away-from-hit toward-Hik away-from-Hik own-arrow swipe'.split();C='any same other'.split();A='anywhere edges'.split()
rows=[]
def band(x,lo,a,b,hi): return 0.02 if x<=lo or x>=hi else 1 if a<=x<=b else max(.02,(x-lo)/(a-lo) if x<a else (hi-x)/(hi-b))
for l in open('o0').readlines()+open('o1').readlines():
    x=l.split();k=tuple(map(int,x[:7]));ra,gr,pl,c4,c8,esc,sp,mx=map(float,x[7:])
    skill=math.log2(max(1,gr/ra)); depth=math.log2(max(1,pl/gr))
    s=dict(skill=band(skill,.1,1,3,5),depth=band(depth,.02,.35,1.5,3),surprise=band(c4,.5,7,25,60),big=band(c8,0,1.2,6,25),esc=band(esc,0,1.2,6,15),choice=band(sp,.05,.6,3,6),len=band(gr,20,110,320,650))
    tot=math.exp(sum(math.log(v) for v in s.values())/len(s)); rows.append((tot,k,ra,gr,pl,c4,c8,esc,sp,mx))
rows.sort(reverse=True)
nm=lambda k:f"{V[k[0]]:6}{T[k[1]]:11}{F[k[2]]:6}{D[k[3]] if k[2]>1 else '-':15}{C[k[4]]:6}{A[k[5]]:9}K{k[6]}"
print('score rule'+' '*50+'rand greedy plan c4 c8 esc choice max')
for r in rows[:28]: print(f"{r[0]:.2f} {nm(r[1])}",*r[2:])
print('pieces: mean score of best quarter')
for i,N in enumerate([V,T,F,D,C,A,['K1','K2','K3']]):
    g=collections.defaultdict(list)
    for r in rows:
        if i==3 and r[1][2]<2: continue
        g[N[r[1][i]-(i==6)]].append(r[0])
    print({k:round(sum(v[:max(1,len(v)//4)])/max(1,len(v)//4),2) for k,v in g.items()})
print('best per verb')
for v in range(6): r=[r for r in rows if r[1][0]==v][0]; print(f"{r[0]:.2f} {nm(r[1])}",*r[2:])
