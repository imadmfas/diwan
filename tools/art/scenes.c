// لوحات الأبواب: تصيير ضوئي بالمسير الشعاعي. الاستعمال: ./scenes <رقم اللوحة> <عرض> <ارتفاع> > خام rgb float
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
typedef struct{float x,y,z;}V;
static inline V v(float a,float b,float c){V r={a,b,c};return r;}
static inline V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);} static inline V mul(V a,float s){return v(a.x*s,a.y*s,a.z*s);} static inline V had(V a,V b){return v(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline V nrm(V a){return mul(a,1/sqrtf(dot(a,a)));} static inline V mixv(V a,V b,float t){return add(mul(a,1-t),mul(b,t));}
static inline float cl(float x){return x<0?0:x>1?1:x;} static inline float ss(float a,float b,float x){x=cl((x-a)/(b-a));return x*x*(3-2*x);}
static inline float h1(int x,int y){unsigned n=x*374761393u+y*668265263u;n=(n^(n>>13))*1274126177u;return ((n^(n>>16))&0xffffff)/16777215.f;}
static float ns(float x,float y){int i=floorf(x),j=floorf(y);float f=x-i,g=y-j;f=f*f*f*(f*(f*6-15)+10);g=g*g*g*(g*(g*6-15)+10);return (h1(i,j)*(1-f)+h1(i+1,j)*f)*(1-g)+(h1(i,j+1)*(1-f)+h1(i+1,j+1)*f)*g;}
static float fbm(float x,float y,int o){float a=.5,s=0;for(int i=0;i<o;i++){s+=a*ns(x,y);float t=x*1.6f+y*1.2f;y=-x*1.2f+y*1.6f;x=t;a*=.5f;}return s;}
static int S;
static V hex(int h){V c=v(((h>>16)&255)/255.f,((h>>8)&255)/255.f,(h&255)/255.f);c.x=powf(c.x,2.2f);c.y=powf(c.y,2.2f);c.z=powf(c.z,2.2f);return c;}
// ---- السماء
static V L; static float moonR;
static V sky(V d,int refl){
  float y=d.y; V c; float m=dot(d,L);
  if(S==0){c=mixv(hex(0x2f5a50),hex(0x0a1a18),ss(-.02,.42,y)); c=add(c,mul(hex(0xC9AA73),.38f*powf(cl(m),26)+.16f*powf(cl(m),5)*ss(.35f,0,y)));}
  else if(S==2){c=mixv(hex(0x8a4550),hex(0x180a14),ss(-.02,.5,y)); c=add(c,mul(hex(0xe2b27a),.55f*powf(cl(m),40)+.2f*powf(cl(m),6)));}
  else if(S==3){c=mixv(hex(0xa85a3a),hex(0x1c1216),ss(-.03,.42,y)); c=add(c,mul(hex(0xf0b070),.7f*powf(cl(m),30)+.28f*powf(cl(m),4)));}
  else {c=mixv(hex(0xd29a55),hex(0x3f3a2a),ss(-.05,.55,y)); c=add(c,mul(hex(0xffd694),.75f*powf(cl(m),60)+.35f*powf(cl(m),5)));}
  float cd=fbm(d.x*3/(fabsf(d.y)+.16f),7+2.2f/(fabsf(d.y)+.16f),5); c=mul(c,1+.55f*(ss(.42,.72,cd)-.3f)*ss(0,.1,y));
  float a=acosf(cl(m)>1?1:m);
  if((S==0||S==2)&&refl!=2){ // هلال: قرص يحجبه قرص
    V L2=nrm(add(L,v(-.62f*moonR,.34f*moonR,0))); float a2=acosf(fminf(dot(d,L2),1)); float k=ss(moonR*1.02f,moonR*.97f,a)*(S==0?ss(moonR*.88f,moonR*.93f,a2):1); c=add(c,mul(hex(0xf6e7c6),k*(S==0?1.0f:.52f*(.72f+.5f*fbm(d.x*26,d.y*26,5)))));
    if(!refl){float sx=d.x/d.z*170,sy=d.y/d.z*170;int i=floorf(sx),j=floorf(sy);float q=h1(i*3+1,j*7);if(q>.982f){float fx=sx-i-.5f,fy=sy-j-.5f;c=add(c,mul(v(.9,.88,.75),(q-.982f)*46*expf(-(fx*fx+fy*fy)*38)*ss(.06,.3,y)));}}
  } else if(refl!=2) c=add(c,mul(hex(S==3?0xffd2a0:0xfff0cc),ss(moonR*1.03f,moonR*.96f,a)*2.6f));
  return c;}
// ---- الأرض
static float rx(float z){return 3.4f*sinf(z*.085f+.3f)+7.5f*sinf(z*.031f+2.2f)*cl(z/50)+1.2f;}
static float dune(float x,float z){float w=2.6f*fbm(x*.05f,z*.05f,3); float a=sinf(x*.13f+z*.045f+w*1.6f+.8f); float r=1-fabsf(a); r=r*r*(1.15f-.15f*r); float b=1-fabsf(sinf(x*.052f-z*.028f+w+2)); return 2.7f*r+5.2f*b*b+.8f*fbm(x*.11f,z*.11f,3)+.1f;}
static float vor(float x,float z,float*id){int i=floorf(x),j=floorf(z);float d1=9,d2=9;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){float px=i+a+.15f+.7f*h1(i+a,j+b),pz=j+b+.15f+.7f*h1(i+a+91,j+b+17),d=(px-x)*(px-x)+(pz-z)*(pz-z);if(d<d1){d2=d1;d1=d;*id=h1(i+a+5,j+b+3);}else if(d<d2)d2=d;}return sqrtf(d2)-sqrtf(d1);}
static float path(float z){return 2.2f*sinf(z*.1f+.6f)+.05f*z;}
static float H(float x,float z){
  if(S==0){float d=fabsf(x-rx(z)),w=2.1f+.02f*z; return dune(x,z)*ss(w,w+9,d)-.7f*(1-ss(w*.6f,w+1.6f,d))+.15f*ss(w,w+3,d);}
  if(S==3){float id,k=vor(x*.52f+.5f*ns(x,z),z*.52f+.5f*ns(x+9,z),&id),p=ss(.7f,2.2f,fabsf(x-path(z))); return -.42f*(1-ss(.0,.13,k))*p*ss(70,20,z)+.1f*id*p-.06f*(1-p)+.05f*fbm(x*2,z*2,4)+7*ss(45,120,z)*powf(fbm(x*.035f+3,z*.03f,5),1.6f)*ss(3,22,fabsf(x-path(z)));}
  return -1;}
static float map6(V p){ // رواق من أقواس متتابعة
  float z=p.z-3.2f*floorf(p.z/3.2f+.5f), x=fabsf(p.x); float inner; 
  { float w=1.55f,sp=2.35f; if(p.y<sp) inner=x-w; else {float cx=-.75f*w; inner=sqrtf((x-cx)*(x-cx)+(p.y-sp)*(p.y-sp))-(w-cx);} }
  float wall=fmaxf(-inner,fabsf(z)-.42f); float rim=fmaxf(fabsf(inner-.16f)-.07f,fabsf(z)-.47f);
  float side=3.6f-x, top=5.6f-p.y; float d=fminf(fminf(wall,rim),fminf(side,top)); return fminf(d,p.y);}
static V render(float u,float w,float asp){
  V ro,f; float fov=1.25f;
  if(S==0){ro=v(0,5.4f,-9);f=nrm(v(.02f,-.075f,1));L=nrm(v(-.33f,.27f,1));moonR=.062f;}
  else if(S==2){ro=v(0,2.2f,0);f=nrm(v(0,.045f,1));L=nrm(v(-.3f,.17f,1));moonR=.085f;}
  else if(S==3){ro=v(0,2.5f,0);f=nrm(v(0,-.06f,1));L=nrm(v(-.26f,.062f,1));moonR=.05f;}
  else if(S==4){ro=v(0,2.6f,0);f=nrm(v(0,.06f,1));L=nrm(v(-.26f,.2f,1));moonR=.075f;}
  else {ro=v(0,1.75f,-1.55f);f=nrm(v(0,.085f,1));fov=1.15f;}
  V r=nrm(v(f.z,0,-f.x)),up=v(f.y*r.z-f.z*r.y,f.z*r.x-f.x*r.z,f.x*r.y-f.y*r.x); V d=nrm(add(add(mul(r,u*asp*.5f*fov),mul(up,w*.5f*fov)),f));
  if(S==6){float t=0;int i;for(i=0;i<160;i++){float h=map6(add(ro,mul(d,t)));if(h<.0012f*t+.0006f||t>70)break;t+=h*.85f;}
    V p=add(ro,mul(d,t)),lp=v(0,2.4f,46),c; float e=.004f; V n=nrm(v(map6(add(p,v(e,0,0)))-map6(add(p,v(-e,0,0))),map6(add(p,v(0,e,0)))-map6(add(p,v(0,-e,0))),map6(add(p,v(0,0,e)))-map6(add(p,v(0,0,-e)))));
    if(t>60)c=mul(hex(0xffe9bd),2.2f); else {
      V al=mixv(hex(0x3f6a78),hex(0x8fa8a0),.3f*fbm(p.x*3+p.z,p.y*3,4)+.2f); if(p.y<.02f){float gx=fabsf(fmodf(fabsf(p.x)+.4f,.8f)-.4f),gz=fabsf(fmodf(p.z+100.4f,.8f)-.4f);al=mul(al,.6f+.4f*ss(0,.03,fminf(gx,gz)));}
      V l=nrm(add(lp,mul(p,-1))); float df=cl(dot(n,l))*.9f+.05f; float bz=p.z-3.2f*floorf(p.z/3.2f); // ضوء جانبي من فتحات بين الأقواس
      float shaft=ss(.75,1.15,bz)*ss(2.45,2.05,bz)*ss(1.5f,3.5f,p.z); float sd=0; {float yy=p.y+ (p.x+3.6f)*.62f; sd=shaft*ss(1.2,1.5,yy)*ss(4.7,4.4,yy)*(p.y<.02f?cl(.75f):cl(n.x*-.2f+.55f));}
      float ao=cl(map6(add(p,mul(n,.35f)))/.35f)*.7f+.3f; c=had(al,add(mul(hex(0xffd9a0),df*1.25f*(.35f+p.z*.03f)),add(mul(hex(0xf3cf94),sd*1.5f),mul(hex(0x4f8aa0),.3f*ao*(.6f+.4f*n.y)))));c=mul(c,ao);
      if(p.y<.02f){V q=v(d.x,-d.y,d.z);float g=powf(cl(dot(q,l)),14);c=add(c,mul(hex(0xffe0a8),g*.6f));}}
    float g=0;for(int k=0;k<40;k++){float tt=t*(k+h1((int)(u*4000),(int)(w*4000)))/40;V q=add(ro,mul(d,tt));float bz=q.z-3.2f*floorf(q.z/3.2f),yy=q.y+(q.x+3.6f)*.62f;g+=ss(3,5,q.z)*ss(.75,1.15,bz)*ss(2.45,2.05,bz)*ss(1.2,1.5,yy)*ss(4.7,4.4,yy)*t/40;}
    c=add(mul(c,expf(-t*.012f)),mul(hex(0xe8c58c),g*.075f+.0125f*fminf(t,46)*powf(cl(dot(d,nrm(add(lp,mul(ro,-1))))),30))); return c;}
  float t=.4f,tm=S==0?260:220; int hit=0; float pt=t;
  int water=(S==0||S==2||S==4); 
  if(S==0||S==3){for(int i=0;i<520&&t<tm;i++){V p=add(ro,mul(d,t));float h=p.y-H(p.x,p.z);if(h<.0008f*t){hit=1;float a=pt,b=t;for(int k=0;k<8;k++){float m=(a+b)/2;V q=add(ro,mul(d,m));if(q.y<H(q.x,q.z))b=m;else a=m;}t=b;break;}pt=t;t+=fmaxf(h*.32f,.012f+.0016f*t);if(p.y>14&&d.y>0)break;}}
  if(water&&d.y<0){float tw=-ro.y/d.y;if(!hit||tw<t){t=tw;hit=2;}}
  V c; if(!hit)return sky(d,0);
  V p=add(ro,mul(d,t)); V hz=sky(nrm(v(d.x,.015f,d.z)),2); float fog;
  if(hit==2){float e=.02f+.0006f*t,sc=S==0?1.6f:.9f; float am=(S==0?.05f:.085f)/(1+t*.012f);
    #define W(X,Z) (fbm((X)*sc,(Z)*sc*2.1f,4)+.5f*ns((X)*4,(Z)*9))
    float w0=W(p.x,p.z); V n=nrm(v(-(W(p.x+e,p.z)-w0)/e*am,1,-(W(p.x,p.z+e)-w0)/e*am)); V q=add(d,mul(n,-2*dot(d,n)));if(q.y<.01f)q.y=.01f;q=nrm(q);
    float fr=.06f+.94f*powf(1-cl(-dot(d,n)),4); V deep=hex(S==0?0x0b201d:S==2?0x1d0d16:0x3a3018); c=add(mul(deep,.8f),mul(sky(q,1),fr)); float sp=powf(cl(dot(q,L)),S==0?260:340);c=add(c,mul(hex(0xf4dcae),sp*(S==0?1.6f:2.4f)));
    fog=1-expf(-t*(S==0?.006f:.0055f));}
  else {float e=.004f+.0012f*t; float h0=H(p.x,p.z); V n=nrm(v(-(H(p.x+e,p.z)-h0)/e,1,-(H(p.x,p.z+e)-h0)/e));
    if(S==0){float rp=.045f*sinf((p.x*1.1f+p.z*.5f+1.2f*fbm(p.x*.4f,p.z*.4f,3))*9)*expf(-t*.035f);n=nrm(add(n,v(rp,0,rp*.5f)));}
    float sh=1;for(float s=.3f;s<34&&sh>.02f;s*=1.32f){V q=add(p,mul(L,s));sh=fminf(sh,cl(.5f+3.2f*(q.y-H(q.x,q.z))/s*2));}
    float df=cl(dot(n,L)); V al=S==0?hex(0x75766a):hex(0x7d5a4a); if(S==3)al=mul(al,.75f+.5f*fbm(p.x*1.4f,p.z*1.4f,4));
    c=had(al,add(mul(hex(S==0?0xe6cf9d:0xffb878),df*sh*(S==0?2.0f:3.4f)),mul(hex(S==0?0x2b524a:0x5a3440),.55f*(.55f+.45f*n.y))));
    float rim=powf(1-cl(-dot(d,n)),5)*.4f;c=add(c,mul(hz,rim*.35f)); fog=1-expf(-t*(S==0?.0085f:.0125f));}
  return mixv(c,hz,fog);}
static V ink(float u,float w,float asp){ // حبر يتفتح في الماء
  float x=u*asp*1.05f,y=w*1.05f; 
  float a1=fbm(x*1.5f+3,y*1.5f,5),b1=fbm(x*1.5f+8.2f,y*1.5f+2.8f,5),a2=fbm(x*1.7f+3.6f*a1+1.7f,y*1.7f+3.6f*b1+9.2f,6),b2=fbm(x*1.7f+3.6f*a1+8.3f,y*1.7f+3.6f*b1+2.8f,6); float f=fbm(x*1.3f+3.4f*a2,y*1.3f+3.4f*b2,7);
  // عمود الحبر النازل ثم تفتحه
  float cx=-.28f+.16f*sinf(y*2.1f)+.5f*(a1-.5f),st=expf(-powf((x-cx)/(.035f+.55f*ss(.75f,-.75f,y)),2)*1.1f)*ss(-1.25f,-.35f,y); float den=st*1.25f+f*1.35f*ss(1.75f,.1f,sqrtf((x+.2f)*(x+.2f)*.42f+(y+.22f)*(y+.22f)*1.05f))-.56f; den=cl(den*1.7f); float ed=ss(0,.35,den);
  // طيات الحبر: ضوء على حواف الانسياب وظل في أعماقه
  float e=.012f,g0=fbm(x*2.2f+4.2f*a2,y*2.2f+4.2f*b2,7),gx=fbm((x+e)*2.2f+4.2f*fbm((x+e)*1.7f+3.6f*a1+1.7f,y*1.7f+3.6f*b1+9.2f,6),y*2.2f+4.2f*b2,7)-g0;
  float fold=powf(cl(1-fabsf(sinf(g0*9.5f+a2*5))),1.6f),lit=cl(.5f+gx*7),dep=ss(.05,.8,den); V dk=mixv(hex(0x0b1b18),hex(0x23574c),expf(-((x+.15f)*(x+.15f)*.9f+(y-.05f)*(y-.05f)*1.1f))*.95f);
  float vis=ed*(.16f+.5f*dep*(.3f+.7f*lit)+.42f*fold*(.35f+.65f*dep)); V c=mixv(dk,mixv(hex(0xb9ad92),hex(0xF6EEDC),lit),cl(vis));
  float gl=ss(.63,.78,fbm(x*3+4*a2,y*3+4*b2,5)+.1f*fold)*ed; return mixv(c,mul(hex(0xD9B777),.55f+.8f*lit),gl*.9f);}
int main(int ac,char**av){S=atoi(av[1]);int W=atoi(av[2]),Hh=atoi(av[3]);float*o=malloc(12L*W*Hh);float asp=(float)W/Hh;int AA=2;
#pragma omp parallel for schedule(dynamic,4)
 for(int j=0;j<Hh;j++)for(int i=0;i<W;i++){V c=v(0,0,0);for(int a=0;a<AA*AA;a++){float u=2*(i+(a%AA+.5f)/AA)/W-1,w=1-2*(j+(a/AA+.5f)/AA)/Hh;V k=S==1?ink(u,w,asp):render(u,w,asp);k.x=fminf(k.x,4);k.y=fminf(k.y,4);k.z=fminf(k.z,4);c=add(c,k);}o[3*(j*(long)W+i)]=c.x/(AA*AA);o[3*(j*(long)W+i)+1]=c.y/(AA*AA);o[3*(j*(long)W+i)+2]=c.z/(AA*AA);}
 fwrite(o,12,(long)W*Hh,stdout);return 0;}
