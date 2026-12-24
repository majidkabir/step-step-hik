#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#define M 36
typedef struct{signed char v[M],b[M];int h,n,t,over,nx[4],nn,beat,calm;}S;
enum{SHADOW=1,SHOVED=2,RHYTHM=4,FAR=8,OPEN=16,HEAVY=32,CALM=64,LANDHIT=128};
static int W,N,K,F,verb;static double R0,R1; static unsigned long long rs=1234567891011ULL;
static inline unsigned rnd(){rs^=rs<<13;rs^=rs>>7;rs^=rs<<17;return rs>>11;} static inline double u01(){return(rnd()&0xffffff)/16777216.;}
static const int DX[4]={1,0,-1,0},DY[4]={0,1,0,-1};
static inline int go(int p,int d){int x=p%W+DX[d],y=p/W+DY[d];return(x<0||y<0||x>=W||y>=W)?-1:y*W+x;}
static int chain,q[4096],qh,qt;
static void hit(S*s,int p){if(p<0||!s->v[p])return;int k=K+(s->b[p]?2:0);if(s->v[p]>k)return;if(++s->v[p]==k+1&&qt<4096)q[qt++]=p;}
static void qfix(int a,int b){for(int i=qh;i<qt;i++)if(q[i]==a)q[i]=b;}
static int free_(S*s,int p){return !s->v[p]&&p!=s->h;}
static void shove(S*s,int p,int d,int far){ if(p<0)return; int me=p==s->h; if(me&&!(F&SHOVED))return; if(!me&&!s->v[p])return;
  int a=p,t,m=0; while((t=go(a,d))>=0&&free_(s,t)){a=t;m++;if(!far)break;}
  if(a!=p){if(me)s->h=a;else{s->v[a]=s->v[p];s->b[a]=s->b[p];s->v[p]=0;qfix(p,a);}}
  t=go(a,d); int bump=(far||!m); if(t<0&&(F&OPEN)&&!me&&bump){ if(s->v[a]<=K+(s->b[a]?2:0)){s->v[a]=0;s->n--;chain++;} return;}
  if(bump&&t>=0&&s->v[t])hit(s,t); if(!me)hit(s,a);}
static void settle(S*s){while(qh<qt&&chain<300){int p=q[qh++];if(!s->v[p]||s->v[p]<=K+(s->b[p]?2:0))continue;int far=(F&FAR)||s->b[p];s->v[p]=0;s->b[p]=0;s->n--;chain++;for(int i=0;i<4;i++)shove(s,go(p,i),i,far);}qh=qt=0;}
static int act(S*s,int d){qh=qt=0;chain=0;int p=s->h,t=go(p,d);if(t<0)return-1;
  if(verb==0){if(s->v[t])hit(s,t);else s->h=t;}
  else {while((t=go(p,d))>=0&&!s->v[t])p=t;s->h=p;if(t>=0){if(verb==1)hit(s,t);else{ // push: he takes the place of the one he hits
      int a=go(t,d);if(a>=0&&!s->v[a]){s->v[a]=s->v[t];s->b[a]=s->b[t];s->v[t]=0;s->h=t;hit(s,a);}else {if(a>=0)hit(s,a);hit(s,t);}}}}
  settle(s); if(F&RHYTHM){if(++s->beat==3){s->beat=0;for(int i=0;i<4;i++)shove(s,go(s->h,i),i,F&FAR);settle(s);}} s->calm=chain>0; return chain;}
static void draw(S*s){double r=R0+s->t*R1;int k=(int)r+(u01()<r-(int)r);if(k>4)k=4;s->nn=0;int f[M],c=0;for(int p=0;p<N;p++)if(free_(s,p))f[c++]=p;for(int i=0;i<k&&c;i++){int j=rnd()%c;s->nx[s->nn++]=f[j];f[j]=f[--c];}}
static void put(S*s,int p){s->v[p]=1;s->b[p]=(F&HEAVY)&&s->t>15&&u01()<.1;s->n++;}
static void arrive(S*s,int blind){s->t++;if(!(F&SHADOW)||blind)draw(s);
  if((F&CALM)&&s->calm)return; int k=s->nn; for(int i=0;i<k;i++){int p=s->nx[i];if(!free_(s,p)){ if((F&LANDHIT)&&s->v[p]){qh=qt=0;hit(s,p);settle(s);} int f[M],c=0;for(int j=0;j<N;j++)if(free_(s,j))f[c++]=j;if(!c){s->over=1;return;}p=f[rnd()%c];}put(s,p);} if(F&SHADOW)draw(s);}
static double val(S*s,int n0){double pr=0;for(int p=0;p<N;p++)if(s->v[p])pr+=(s->v[p]-1.)/K;return n0-s->n+.25*pr+u01()*.02;}
static int greedy(S*s,double*sp){int bm=-1,c=0;double b=-1e9,sum=0;for(int m=0;m<4;m++){S t=*s;if(act(&t,m)<0)continue;double v=val(&t,s->n);sum+=v;c++;if(v>b)b=v,bm=m;}if(sp&&c)*sp=b-sum/c;return bm;}
static int plan(S*s){int bm=-1;double b=-1e9;for(int m=0;m<4;m++){S z=*s;if(act(&z,m)<0)continue;double tot=0;for(int k=0;k<8;k++){S t=z;arrive(&t,0);for(int d=0;d<4&&!t.over;d++){int g=greedy(&t,0);act(&t,g);arrive(&t,0);}tot+=t.over?-20:val(&t,s->n);}if(tot>b)b=tot,bm=m;}return bm;}
int main(int c,char**v){int part=atoi(v[1]),i=0;R0=.7;R1=1/300.;
 for(W=5;W<=6;W++)for(verb=0;verb<3;verb++)for(K=2;K<=3;K++)for(F=0;F<256;F++){ if((F&LANDHIT)&&!(F&SHADOW))continue; if((i++&1)!=part)continue;N=W*W;double L[3]={0},c5[3]={0},c10[3]={0},es=0,ch=0,mx=0,all=0;
  for(int b=0;b<3;b++){int G=b==2?8:24;double T=0;for(int g=0;g<G;g++){S s;memset(&s,0,sizeof s);s.h=N/2;for(int j=0;j<N/4;j++){int p=rnd()%N;if(free_(&s,p))put(&s,p);}draw(&s);int hi=0,m1=0;while(!s.over&&s.t<800){double sp=0;int m;if(b==0){do m=rnd()&3;while(go(s.h,m)<0);}else m=b==1?greedy(&s,&sp):plan(&s);int k=act(&s,m);if(b==1)ch+=sp;if(k>=5)c5[b]++;if(k>=10)c10[b]++;if(k>m1)m1=k;if(b==2){if(s.n>=N*.75)hi=1;if(hi&&s.n<=N*.4)es++,hi=0;if(!s.n)all++;}arrive(&s,0);}T+=s.t;if(b==2)mx+=m1;}
    L[b]=T/G;c5[b]/=T/100;c10[b]/=T/100;if(b==1)ch/=T;if(b==2)es/=T/100,mx/=G,all/=T/100;}
  printf("%d %d %d %d %.0f %.0f %.0f %.2f %.2f %.2f %.2f %.2f %.2f %.1f %.2f\n",W,verb,K,F,L[0],L[1],L[2],c5[1],c5[2],c10[1],c10[2],es,ch,mx,all);fflush(stdout);} }
