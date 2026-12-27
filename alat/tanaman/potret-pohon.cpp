// Memotret pohon hasil susun-pohon.py dari N x N arah (kisi setengah oktahedron) ke satu atlas impostor.
//   g++ -O3 -march=native -pthread -o potret potret-pohon.cpp
//   ./potret <folder kerja/jenis> <N> <titik per petak> <contoh per titik>
// Keluarannya mentah, 8 bit: warna.rgb (sudah dibuka: akar kuadrat dari linear), alfa.gray, rinci.rgba = arah permukaan x y di petak, kedalaman, langit yang terlihat.
// Arah permukaan = campuran arah helai dan arah luar gumpal (landaian kerapatan daun), jadi terang gelapnya mengalir per gumpal seperti tajuk sungguhan.
#include <cstdio>
#include <cstdlib>
#include <cstdint>
#include <cstring>
#include <cmath>
#include <vector>
#include <string>
#include <thread>
#include <atomic>
#include <algorithm>
using namespace std; typedef float F;
struct V{F x,y,z;V operator+(V b)const{return{x+b.x,y+b.y,z+b.z};}V operator-(V b)const{return{x-b.x,y-b.y,z-b.z};}V operator*(F s)const{return{x*s,y*s,z*s};}};
static F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}static V norm(V a){F l=sqrtf(dot(a,a));return l>1e-12f?a*(1/l):V{0,1,0};}
struct Tex{int daun;F w[3];vector<vector<F>>m;}; // tingkat mip, rgba linear, warna dikali alfa
static const int G=112;static vector<F>rapat(G*G*G),langit(G*G*G);static vector<V>landai(G*G*G);
static F lin(F c){return c<=.04045f?c/12.92f:powf((c+.055f)/1.055f,2.4f);}
static int gi(F v){int i=int((v*.5f+.5f)*G);return i<0?0:i>=G?G-1:i;}
static F cuplik(const vector<F>&A,V p){F x=(p.x*.5f+.5f)*G-.5f,y=(p.y*.5f+.5f)*G-.5f,z=(p.z*.5f+.5f)*G-.5f;x=min(max(x,0.f),G-1.01f);y=min(max(y,0.f),G-1.01f);z=min(max(z,0.f),G-1.01f);int i=x,j=y,k=z;F a=x-i,b=y-j,c=z-k,s=0;for(int q=0;q<8;q++)s+=A[((k+(q>>2))*G+j+((q>>1)&1))*G+i+(q&1)]*((q&1)?a:1-a)*((q&2)?b:1-b)*((q&4)?c:1-c);return s;}
template<class Q>static void bagi(int n,Q f){int t=max(1u,thread::hardware_concurrency());atomic<int>u{0};vector<thread>L;for(int i=0;i<t;i++)L.emplace_back([&]{int k;while((k=u++)<n)f(k);});for(auto&x:L)x.join();}
int main(int argc,char**argv){string D=argv[1];int N=atoi(argv[2]),S=atoi(argv[3]),SS=atoi(argv[4]);FILE*f=fopen((D+"/pohon.bin").c_str(),"rb");int h[3];F r[2];if(!f||!fread(h,4,3,f)||!fread(r,4,2,f))return 1;int nv=h[0],nt=h[1];
  vector<V>P(nv),M(nv);vector<F>U(nv*2);vector<uint32_t>I(nt*3);vector<uint8_t>T(nt);size_t ok=fread(P.data(),12,nv,f)+fread(M.data(),12,nv,f)+fread(U.data(),8,nv,f)+fread(I.data(),12,nt,f)+fread(T.data(),1,nt,f);(void)ok;
  vector<Tex>X(h[2]);for(auto&x:X){vector<uint8_t>b(1024*1024*4);ok=fread(&x.daun,4,1,f)+fread(x.w,4,3,f)+fread(b.data(),1,b.size(),f);vector<F>a(b.size());for(size_t i=0;i<b.size();i+=4){F al=b[i+3]/255.f;for(int k=0;k<3;k++)a[i+k]=lin(b[i+k]/255.f)*x.w[k]*al;a[i+3]=al;}x.m.push_back(a);for(int s=512;s>=4;s/=2){auto&o=x.m.back();vector<F>q(s*s*4);for(int y=0;y<s;y++)for(int z=0;z<s;z++)for(int k=0;k<4;k++)q[(y*s+z)*4+k]=.25f*(o[(y*2*s*2+z*2)*4+k]+o[(y*2*s*2+z*2+1)*4+k]+o[((y*2+1)*s*2+z*2)*4+k]+o[((y*2+1)*s*2+z*2+1)*4+k]);x.m.push_back(q);}}fclose(f);
  for(auto&p:P){p.y-=r[1];p=p*(1/r[0]);}
  // kerapatan daun per kotak
  vector<F>lod(nt);for(int t=0;t<nt;t++){uint32_t*i=&I[t*3];V a=P[i[1]]-P[i[0]],b=P[i[2]]-P[i[0]],c=cross(a,b);F l=.5f*sqrtf(dot(c,c)),u=fabsf((U[i[1]*2]-U[i[0]*2])*(U[i[2]*2+1]-U[i[0]*2+1])-(U[i[2]*2]-U[i[0]*2])*(U[i[1]*2+1]-U[i[0]*2+1]))*.5f*1024*1024;lod[t]=.5f*log2f(max(1e-9f,u/max(1e-14f,l*(S*SS*.5f)*(S*SS*.5f))));V m=(P[i[0]]+P[i[1]]+P[i[2]])*(1/3.f);rapat[(gi(m.z)*G+gi(m.y))*G+gi(m.x)]+=l*(X[T[t]].daun?.62f:.8f)*(G*.5f)*(G*.5f);}
  auto kabur=[&](vector<F>&A,int kali){vector<F>B(A.size());while(kali--)for(int e=0;e<3;e++){int s=e==0?1:e==1?G:G*G;for(int k=0;k<G;k++)for(int j=0;j<G;j++)for(int i=0;i<G;i++){int q=(k*G+j)*G+i,c=e==0?i:e==1?j:k;B[q]=.5f*A[q]+.25f*(A[c>0?q-s:q]+A[c<G-1?q+s:q]);}A.swap(B);}};
  kabur(rapat,2);vector<F>lebar=rapat;kabur(lebar,14);
  // langit yang terlihat dari tiap kotak: redup menurut banyaknya daun yang dilewati
  vector<V>arah;for(int i=0;i<40;i++){F y=(i+.5f)/40,a=i*2.399963f,q=sqrtf(1-y*y);arah.push_back({q*cosf(a),y,q*sinf(a)});}
  bagi(G,[&](int k){for(int j=0;j<G;j++)for(int i=0;i<G;i++){V p{(i+.5f)/G*2-1,(j+.5f)/G*2-1,(k+.5f)/G*2-1};F s=0,w=0;for(V d:arah){F t=0;for(int q=1;q<40;q++){V a=p+d*(q*2.4f/G);if(fabsf(a.x)>1||fabsf(a.y)>1||fabsf(a.z)>1)break;t+=rapat[(gi(a.z)*G+gi(a.y))*G+gi(a.x)]*1.2f;}F c=.35f+.65f*d.y;s+=c*expf(-.38f*t);w+=c;}int q=(k*G+j)*G+i;langit[q]=s/w;int a=max(i-1,0),b=min(i+1,G-1),c=max(j-1,0),d=min(j+1,G-1),e=max(k-1,0),g=min(k+1,G-1);landai[q]=norm(V{lebar[(k*G+j)*G+a]-lebar[(k*G+j)*G+b],lebar[(k*G+c)*G+i]-lebar[(k*G+d)*G+i],lebar[(e*G+j)*G+i]-lebar[(g*G+j)*G+i]});}});
  vector<F>LX(G*G*G),LY(G*G*G),LZ(G*G*G);for(int i=0;i<G*G*G;i++){LX[i]=landai[i].x;LY[i]=landai[i].y;LZ[i]=landai[i].z;}
  const int A=N*S,Q=S*SS;vector<uint8_t>W(A*A*3),AL(A*A),C(A*A*4);
  bagi(N*N,[&](int no){int gx=no%N,gy=no/N;F ex=gx*2.f/(N-1)-1,ey=gy*2.f/(N-1)-1;V d{(ex+ey)*.5f,0,(ex-ey)*.5f};d.y=1-fabsf(d.x)-fabsf(d.z);d=norm(d);V R=d.x*d.x+d.z*d.z>1e-6f?norm(V{d.z,0,-d.x}):V{1,0,0},Y=cross(d,R);
    vector<F>Z(Q*Q,-9);vector<int>id(Q*Q,-1);vector<F>ba(Q*Q*2);vector<V>S3(nv);for(int i=0;i<nv;i++)S3[i]={(dot(P[i],R)*.5f+.5f)*Q,(.5f-dot(P[i],Y)*.5f)*Q,dot(P[i],d)};
    for(int t=0;t<nt;t++){uint32_t*i=&I[t*3];V a=S3[i[0]],b=S3[i[1]],c=S3[i[2]];F ar=(b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y);if(fabsf(ar)<1e-9f)continue;int x0=max(0,(int)ceilf(min({a.x,b.x,c.x})-.5f)),x1=min(Q-1,(int)floorf(max({a.x,b.x,c.x})-.5f)),y0=max(0,(int)ceilf(min({a.y,b.y,c.y})-.5f)),y1=min(Q-1,(int)floorf(max({a.y,b.y,c.y})-.5f));if(x0>x1||y0>y1)continue;F ia=1/ar;const Tex&x=X[T[t]];
      for(int y=y0;y<=y1;y++)for(int z=x0;z<=x1;z++){F px=z+.5f,py=y+.5f,v=((px-a.x)*(c.y-a.y)-(c.x-a.x)*(py-a.y))*ia,w=((b.x-a.x)*(py-a.y)-(px-a.x)*(b.y-a.y))*ia;if(v<0||w<0||v+w>1)continue;F zz=a.z+(b.z-a.z)*v+(c.z-a.z)*w;int q=y*Q+z;if(zz<=Z[q])continue;
        F uu=U[i[0]*2]*(1-v-w)+U[i[1]*2]*v+U[i[2]*2]*w,vv=U[i[0]*2+1]*(1-v-w)+U[i[1]*2+1]*v+U[i[2]*2+1]*w;{int s=1024;int tx=((int)floorf(uu*s))&(s-1),ty=((int)floorf(vv*s))&(s-1);if(x.m[0][(ty*s+tx)*4+3]<.45f)continue;}Z[q]=zz;id[q]=t;ba[q*2]=v;ba[q*2+1]=w;}}
    vector<F>w3(S*S*4),a3(S*S),k3(S*S*4);
    for(int y=0;y<Q;y++)for(int z=0;z<Q;z++){int q=y*Q+z,t=id[q];if(t<0)continue;uint32_t*i=&I[t*3];F v=ba[q*2],w=ba[q*2+1],u=1-v-w,uu=U[i[0]*2]*u+U[i[1]*2]*v+U[i[2]*2]*w,vv=U[i[0]*2+1]*u+U[i[1]*2+1]*v+U[i[2]*2+1]*w;const Tex&x=X[T[t]];int l=min(max((int)(lod[t]+.5f),0),7),s=1024>>l,tx=((int)floorf(uu*s))&(s-1),ty=((int)floorf(vv*s))&(s-1);const F*c=&x.m[l][(ty*s+tx)*4];F al=max(c[3],.05f);
      V p=P[i[0]]*u+P[i[1]]*v+P[i[2]]*w,n=norm(M[i[0]]*u+M[i[1]]*v+M[i[2]]*w);if(dot(n,d)<0)n=n*-1;V g{cuplik(LX,p),cuplik(LY,p),cuplik(LZ,p)};n=x.daun?norm(n*.55f+g*1.f):norm(n+g*.25f);if(dot(n,d)<.05f)n=norm(n+d*(.05f-dot(n,d)));int o=(y/SS)*S+z/SS;
      for(int k=0;k<3;k++)w3[o*4+k]+=c[k]/al;a3[o]+=1;k3[o*4]+=dot(n,R);k3[o*4+1]+=dot(n,Y);k3[o*4+2]+=Z[q];k3[o*4+3]+=cuplik(langit,p+n*(1.2f/G));}
    for(int o=0;o<S*S;o++)if(a3[o]>0)for(int k=0;k<4;k++){w3[o*4+k]/=a3[o];k3[o*4+k]/=a3[o];}
    // titik kosong diisi rata-rata tetangganya, supaya tepinya tidak hitam di mip yang kecil
    vector<F>B(S*S*8);vector<F>bb(S*S);for(int o=0;o<S*S;o++){bb[o]=min(1.f,a3[o]);for(int k=0;k<4;k++){B[o*8+k]=w3[o*4+k]*bb[o];B[o*8+4+k]=k3[o*4+k]*bb[o];}}
    struct Lp{int s;vector<F>c,b;};vector<Lp>L;L.push_back({S,B,bb});while(L.back().s>1){auto&p=L.back();int s=(p.s+1)/2;Lp q{s,vector<F>(s*s*8),vector<F>(s*s)};for(int y=0;y<p.s;y++)for(int z=0;z<p.s;z++){int o=y/2*s+z/2,i=y*p.s+z;q.b[o]+=p.b[i];for(int k=0;k<8;k++)q.c[o*8+k]+=p.c[i*8+k];}for(int o=0;o<s*s;o++)if(q.b[o]>1){for(int k=0;k<8;k++)q.c[o*8+k]/=q.b[o];q.b[o]=1;}L.push_back(q);}
    for(int l=(int)L.size()-2;l>=0;l--){auto&p=L[l];auto&q=L[l+1];for(int y=0;y<p.s;y++)for(int z=0;z<p.s;z++){int i=y*p.s+z;F s=1-min(1.f,p.b[i]);if(s<=0)continue;F fy=(y+.5f)*.5f-.5f,fx=(z+.5f)*.5f-.5f;int y0=floorf(fy),x0=floorf(fx);F c[8]={0};for(int e=0;e<4;e++){int yy=min(max(y0+(e>>1),0),q.s-1),xx=min(max(x0+(e&1),0),q.s-1);F g=((e>>1)?fy-y0:1-fy+y0)*((e&1)?fx-x0:1-fx+x0);for(int k=0;k<8;k++)c[k]+=g*q.c[(yy*q.s+xx)*8+k];}for(int k=0;k<8;k++)p.c[i*8+k]+=s*c[k];p.b[i]=1;}}
    auto b8=[](F v){return(uint8_t)min(255.f,max(0.f,v*255+.5f));};for(int y=0;y<S;y++)for(int z=0;z<S;z++){int o=y*S+z,q=(gy*S+y)*A+gx*S+z;F*c=&L[0].c[o*8];for(int k=0;k<3;k++)W[q*3+k]=b8(sqrtf(max(0.f,c[k])));AL[q]=b8(a3[o]/(SS*SS));C[q*4]=b8(c[4]*.5f+.5f);C[q*4+1]=b8(c[5]*.5f+.5f);C[q*4+2]=b8(c[6]*.5f+.5f);C[q*4+3]=b8(c[7]);}
  });
  auto tulis=[&](const char*n,vector<uint8_t>&v){FILE*o=fopen((D+n).c_str(),"wb");fwrite(v.data(),1,v.size(),o);fclose(o);};tulis("/warna.rgb",W);tulis("/alfa.gray",AL);tulis("/rinci.rgba",C);}
