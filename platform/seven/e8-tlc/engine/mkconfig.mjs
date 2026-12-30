// node mkconfig.mjs : writes config.json (boxes are in 1200-px look-copy pixels, see build.py)
import fs from 'fs';
const cuts={
 car:['modelt_sheet',[712,180,903,381]], car_side:['modelt_sheet',[303,180,658,381]], wreck:['accident1922',[362,240,872,740]],
 victim:['state_n',[993,755,1064,920]],
 m_wom1:['market1906a',[470,612,562,802]], m_man1:['market1906a',[358,588,438,790]], m_man2:['market1906a',[598,580,672,732]],
 m_man3:['market1906a',[674,574,742,718]], m_man4:['market1906a',[124,574,198,721]], m_wom2:['market1906a',[243,578,322,716]],
 cop:['cop1911',[545,282,772,668]],
 ring:['kids_grp',[292,296,798,656]], trike1:['kids_trike',[280,258,472,655]], trike2:['kids_trike',[628,202,826,655]],
 boy1:['kids_trike',[852,203,1018,632]], boy2:['kids_trike',[43,253,192,640]], boy3:['kids_trike',[552,248,668,585]],
 tots:['kids_street',[375,295,662,595]], tot:['kids_street',[713,295,838,597]]
};
const plates={state:['state_n',[14,14,1186,950]],fountain:['fountain1907',[78,72,1108,878]],la:['la1922',[28,28,1172,697]],
 poster:['poster1937',[20,10,990,1190]],cartoon:['cartoon1926',[168,14,1178,812]]};
const tex={};for(const k in plates)tex[k]=k+'.jpg';for(const k in cuts)tex[k]=k+'.png';
const c=(n,h,x,z,vx=0,flip=false)=>({n,h,x,z,vx,flip});
const config={blur:4,solid:['car','car_side','m_wom2','boy3','m_man2'],cuts,plates,tex,
 state:{cam:{W:1172,H:936,px:731,py:561,f:950,h:3.8,ox:-4.8,oz:9},box:{L:-13,R:11,near:-6,far:75,top:34,roof:false}},
 film:{start:360,count:780,rate:1,w:720,h:540,crop:[0,0,.15,-1.0],rings:[
   {t0:1.05,t1:2.3,p:[[384,315,352,230],[396,378,372,245],[408,445,385,275],[420,560,403,280]]},
   {t0:1.35,t1:2.3,p:[[384,170,362,235],[396,235,390,240],[408,310,400,250],[420,385,402,262]]}]},
 crowd1:[c('ring',1.45,-2.9,-12.5),c('trike1',1.25,3.0,-10.5,-.25),c('trike2',1.45,-4.0,-9),c('boy1',1.25,3.6,-8),
  c('tots',1.15,2.5,-17),c('tot',1.0,-1.6,-20,.2),c('m_man1',1.78,-3.4,-16,.55),c('m_wom1',1.7,3.9,-14,-.5,true),
  c('m_man2',1.76,1.9,-22,-.45),c('m_man3',1.75,-2.2,-25,.4),c('m_wom2',1.68,4.4,-23),c('m_man4',1.74,-4.6,-20,.35),
  c('cop',1.82,4.3,-18),c('victim',1.78,-4.2,-27,.3),c('boy2',1.2,1.4,-27),c('boy3',1.2,-.6,-29,.15)],
 four:[{n:'m_man1',h:1.8,x:-1.15,o:0,dx:-.5},{n:'m_wom1',h:1.72,x:-.2,o:1,dx:.1},{n:'m_man2',h:1.78,x:.75,o:2,dx:.55},{n:'m_man3',h:1.76,x:1.6,o:3}],
 fountain:{cam:{W:1030,H:806,px:497,py:433,f:850,h:13,ox:-4,oz:24},box:{L:-24,R:22,near:-4,far:110,top:60,roof:false},
  glyph:{x:0,z:-24,w:9,d:14},
  camkeys:[[0,4.5,-7,0,1.2,-24,54,0],[0,13,-7,0,0,-23,52,.012],[.5,17,-10,0,0,-24,50,.02],[0,20.5,-12,0,0,-24.4,50,0],[0,9,-8,0,.5,-26,54,0],[.3,2.2,-6,-.2,1.5,-20,58,-.03]]},
 la:{cam:{W:1144,H:669,px:572,py:317,f:1000,h:14,ox:0,oz:40},box:{L:-34,R:34,near:-6,far:150,top:60,roof:false},
  bars:{n:7,w:.75,d:6,x:0,z:-20,gap:1.35,kerb:6},
  cars:[{n:'car_side',h:2.1,x0:-13,z:-25,v:6.5,d:.55,flip:true},{n:'car_side',h:2.1,x0:14,z:-30,v:-5.5,d:.9},{n:'car_side',h:2.1,x0:-17,z:-15.5,v:5,d:1.5,flip:true}]},
 walkers:['m_man1','m_wom1','m_man2','m_man3','m_man4','m_wom2','victim','cop','boy1','boy3']};
fs.writeFileSync(new URL('config.json',import.meta.url),JSON.stringify(config,null,1));
