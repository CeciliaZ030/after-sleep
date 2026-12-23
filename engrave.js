// The engraver's line. By day it is cut into the land. By night the same line carries light.
// Banknotes, sea charts and star maps are drawn this way: one family of curves, and the width of each line is the shade.
export const ENGRAVE=`
// Isolines of any smooth field, about gap pixels apart at every distance. width runs 0 to 1. Lines split in two as they come closer, never all at once.
float isolines(float f,float cell,float gap,float width){
 float w=max(fwidth(f),1e-6),l=log2(max(w*gap/cell,1.)),k=floor(l),b=l-k,s=cell*exp2(k);
 float a0=abs(fract(f/s+.5)-.5)*s/w,a1=abs(fract(f/s*.5+.5)-.5)*s*2./w,h=.35+1.5*width;
 float fine=1.-smoothstep(h,h+1.,a0),coarse=1.-smoothstep(h,h+1.,a1);
 return mix(fine,coarse,smoothstep(.25,1.,b));
}
float hair(float d,float px){float w=fwidth(d)+1e-6;return 1.-smoothstep(px,px+1.1,abs(d)/w);}
// Guilloche. A few waves share one ring and pass over and under. p is in units of the outer radius.
float guilloche(vec2 p,float petals,float turn){
 float r=length(p);if(r>1.04||r<.05)return 0.;
 float a=atan(p.y,p.x),m=0.;
 for(int i=0;i<6;i++){float q=float(i)*1.0471976;
  m=max(m,hair(r-(.80+.12*cos(a*petals+q+turn)+.03*cos(a*petals*2.+q*2.)),.35));
  m=max(m,hair(r-(.44+.17*cos(a*petals*.5+q-turn)),.3)*.85);}
 m=max(m,hair(r-.985,.7));m=max(m,hair(r-.955,.2));m=max(m,hair(r-.63,.5));m=max(m,hair(r-.655,.2));m=max(m,hair(r-.22,.5));
 float w=max(length(dFdx(p)),length(dFdy(p)));return m*mix(1.,.16,smoothstep(.012,.05,w));
}
`
