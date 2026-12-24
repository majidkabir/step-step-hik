// Small pieces of games, combined every way, each combination played by three bots.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#define W 5
#define N 25
typedef struct {signed char v[N]; /*0 none, else 1+hits*/ signed char d[N],c[N]; int h; int n; int turn; int over;} S;
enum{WALK,SLIDE,STEP,PLACE,FLING,DASH}; enum{BLAST,KNOCK,LEAP,LINE};
typedef struct {int verb,touch,fire,dir,col,arr,K;} R;
static R r; static unsigned long long rs=88172645463325252ULL;
static inline unsigned rnd(){rs^=rs<<13;rs^=rs>>7;rs^=rs<<17;return rs>>11;}
static inline double u01(){return (rnd()&0xffffff)/16777216.0;}
static const int DX[4]={1,0,-1,0},DY[4]={0,1,0,-1};
static inline int go(int p,int d){int x=p%W+DX[d],y=p/W+DY[d];return(x<0||y<0||x>=W||y>=W)?-1:y*W+x;}
static int hero(){return r.verb==WALK||r.verb==DASH||r.verb==SLIDE||r.verb==STEP;}
static int chain,wave; static int qs[4096],qd[4096],qh,qt;
static int toward(int p,int h){int dx=h%W-p%W,dy=h/W-p/W; if(abs(dx)>=abs(dy))return dx>0?0:2; return dy>0?1:3;}
static void hit(S*s,int p,int d,int col){ if(p<0||!s->v[p])return; if(p==s->h&&hero())return;
  if(r.col==1&&col>=0&&s->c[p]!=col)return; if(r.col==2&&col>=0&&s->c[p]==col)return;
  if(s->v[p]>r.K)return; s->v[p]++; if(s->v[p]==r.K+1&&qt<4096){qs[qt]=p;qd[qt]=d;qt++;} }
static void settle(S*s,int sd){ while(qh<qt){int p=qs[qh],d=qd[qh];qh++; if(s->v[p]<=r.K)continue; chain++; if(chain>200)break; int c=s->c[p];
  int f=d; if(r.dir==1)f=toward(p,s->h);else if(r.dir==2)f=(toward(p,s->h)+2)%4;else if(r.dir==3)f=s->d[p];else if(r.dir==4)f=sd;
  if(r.fire==BLAST){s->v[p]=0;s->n--;for(int i=0;i<4;i++)hit(s,go(p,i),i,c);}
  else if(r.fire==KNOCK){s->v[p]=0;s->n--;for(int i=0;i<4;i++){int q=go(p,i);if(q<0||!s->v[q]||(q==s->h&&hero())||s->v[q]>r.K)continue;int t=go(q,i); if(t>=0&&!s->v[t]&&!(hero()&&t==s->h)){s->v[t]=s->v[q];s->d[t]=s->d[q];s->c[t]=s->c[q];s->v[q]=0;q=t;}else if(t>=0)hit(s,t,i,c);hit(s,q,i,c);}}
  else if(r.fire==LEAP){int q=p,t; while((t=go(q,f))>=0&&!s->v[t]&&!(hero()&&t==s->h))q=t; int cc=s->c[p],dd=s->d[p]; s->v[p]=0; if(t<0)s->n--; else {s->v[q]=1;s->c[q]=cc;s->d[q]=dd;hit(s,t,f,c);}}
  else {s->v[p]=0;s->n--;int t=p;while((t=go(t,f))>=0)hit(s,t,f,c);} } qh=qt=0;}
static void around(S*s,int p){for(int i=0;i<4;i++)hit(s,go(p,i),i,-1);}
static void mv(S*s,int a,int b){s->v[b]=s->v[a];s->d[b]=s->d[a];s->c[b]=s->c[a];s->v[a]=0;}
static int nmoves(){return r.verb==PLACE?N:r.verb==FLING?N*4:4;}
static int act(S*s,int m){ // returns chain or -1 if not a move
  qh=qt=0;chain=0; int sd=m%4;
  if(r.verb==WALK){int t=go(s->h,m);if(t<0)return -1; if(s->v[t]){hit(s,t,m,-1);if(r.touch)around(s,s->h);}else{s->h=t;if(r.touch)around(s,t);}}
  else if(r.verb==DASH){int p=s->h,t;while((t=go(p,m))>=0&&!s->v[t])p=t; if(p==s->h&&t<0)return -1; s->h=p; if(t>=0)hit(s,t,m,-1); if(r.touch)around(s,p);}
  else if(r.verb==SLIDE||r.verb==STEP){ int moved=0,ht[N],hn=0; for(int k=0;k<N;k++){int x=k%W,y=k/W; // nearest the wall first
      int a=m==0?W-1-y:m==2?y:x; int l=m==0||m==2?x:y; (void)a;(void)l; int p= m==0?x*W+(W-1-y):m==2?x*W+y:m==1?(W-1-y)*W+x:y*W+x; int ish=p==s->h; if(!s->v[p]&&!ish)continue; int q=p,t,st=0; while((t=go(q,m))>=0&&!s->v[t]&&t!=s->h){q=t;st++;if(r.verb==STEP)break;}
      if(q!=p){moved=1;if(ish)s->h=q;else mv(s,p,q); t=go(q,m); if(t>=0&&(s->v[t]))ht[hn++]=t; if(ish&&r.touch)around(s,q);} }
    if(!moved)return -1; for(int i=0;i<hn;i++)hit(s,ht[i],m,-1);}
  else if(r.verb==PLACE){ if(s->v[m])return -1; s->v[m]=1;s->n++;s->d[m]=rnd()&3;s->c[m]=rnd()%3;sd=rnd()&3; if(r.touch)around(s,m); else {for(int i=0;i<4;i++){int q=go(m,i);if(q>=0&&s->v[q]){hit(s,q,i,-1);break;}}}}
  else {int p=m/4,d=m%4; if(!s->v[p])return -1; int q=p,t;while((t=go(q,d))>=0&&!s->v[t])q=t; if(q==p&&t<0)return -1; if(q!=p)mv(s,p,q); if(t>=0)hit(s,t,d,-1); if(r.touch)around(s,q);}
  settle(s,sd); return chain;}
static void arrive(S*s,int m){ double rate=.55+s->turn/260.; if(r.verb==PLACE)rate-=.35; int k=(int)rate+(u01()<rate-(int)rate); s->turn++;
  while(k--){int fr[N],f=0; for(int p=0;p<N;p++)if(!s->v[p]&&!(hero()&&p==s->h)){ if(r.arr==1){int x=p%W,y=p/W;if(x&&y&&x<W-1&&y<W-1)continue;} fr[f++]=p;} if(!f){s->over=1;return;} int p=fr[rnd()%f]; s->v[p]=1;s->c[p]=rnd()%3;s->d[p]=rnd()&3;s->n++; } }
static double val(S*s,int n0){double pr=0;for(int p=0;p<N;p++)if(s->v[p])pr+=(s->v[p]-1.)/r.K;return n0-s->n+.25*pr+u01()*.02;}
static int greedy(S*s,double*best,double*spread){int bm=-1;double b=-1e9,sum=0;int c=0;for(int m=0;m<nmoves();m++){S t=*s;if(act(&t,m)<0)continue;double v=val(&t,s->n);sum+=v;c++;if(v>b){b=v;bm=m;}} if(best)*best=b; if(spread)*spread=c?b-sum/c:0; return bm;}
static int rmove(S*s){int f[100],n=0;for(int m=0;m<nmoves();m++){S t=*s;if(act(&t,m)>=0)f[n++]=m;}return n?f[rnd()%n]:-1;}
static int plan(S*s){ int cm[100],cn=0;double cv[100]; for(int m=0;m<nmoves();m++){S t=*s;if(act(&t,m)<0)continue;cm[cn]=m;cv[cn++]=val(&t,s->n);} if(!cn)return -1;
  for(int i=0;i<cn;i++)for(int j=i+1;j<cn;j++)if(cv[j]>cv[i]){double a=cv[i];cv[i]=cv[j];cv[j]=a;int b=cm[i];cm[i]=cm[j];cm[j]=b;} if(cn>6)cn=6; int bm=cm[0];double b=-1e9;
  for(int i=0;i<cn;i++){double tot=0;for(int k=0;k<5;k++){S t=*s;act(&t,cm[i]);arrive(&t,cm[i]);for(int d=0;d<3&&!t.over;d++){int g=greedy(&t,0,0);if(g<0){t.over=1;break;}act(&t,g);arrive(&t,g);}tot+=t.over?-20:val(&t,s->n);} if(tot>b){b=tot;bm=cm[i];}} return bm;}
typedef struct{double len,c4,c8,esc,spread,mx;}M;
static M play(int bot,int games){M a={0};double T=0;for(int g=0;g<games;g++){S s;memset(&s,0,sizeof s);s.h=hero()?12:-1;for(int i=0;i<7;i++){int p=rnd()%N;if(!s.v[p]&&p!=s.h){s.v[p]=1;s.n++;s.c[p]=rnd()%3;s.d[p]=rnd()&3;}} int hi=0,mx=0;
   while(!s.over&&s.turn<700){double sp=0;int m=bot==0?rmove(&s):bot==1?greedy(&s,0,&sp):plan(&s);if(bot==1)a.spread+=sp;if(m<0){break;}int c=act(&s,m);if(c>=4)a.c4++;if(c>=8)a.c8++;if(c>mx)mx=c;if(s.n>=19)hi=1;if(hi&&s.n<=11){a.esc++;hi=0;}arrive(&s,m);}
   T+=s.turn;a.mx+=mx;} a.len=T/games;a.c4/=T/100;a.c8/=T/100;a.esc/=T/100;a.spread/=T;a.mx/=games;return a;}
int main(int c,char**v){int part=atoi(v[1]),i=0;
 for(int ve=0;ve<6;ve++)for(int to=0;to<2;to++)for(int fi=0;fi<4;fi++)for(int di=0;di<5;di++){ if(fi<2&&di)continue; for(int co=0;co<3;co++)for(int ar=0;ar<2;ar++)for(int K=1;K<=3;K++){
  if((i++&1)!=part)continue; r=(R){ve,to,fi,di,co,ar,K}; if((di==1||di==2)&&!hero())continue;
  M a=play(0,24),b=play(1,24),p=play(2,8); printf("%d %d %d %d %d %d %d %.1f %.1f %.1f %.2f %.2f %.2f %.2f %.1f\n",ve,to,fi,di,co,ar,K,a.len,b.len,p.len,p.c4,p.c8,p.esc,b.spread,p.mx);fflush(stdout);} } }
