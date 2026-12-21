(async function(){
try{
 const unpack=async text=>{
 const bytes=atob(text),zipped=new Uint8Array(bytes.length)
 for(let i=0;i<bytes.length;i++)zipped[i]=bytes.charCodeAt(i)
 const output=new Blob([zipped]).stream().pipeThrough(new DecompressionStream('gzip'))
 return new Uint8Array(await new Response(output).arrayBuffer())
 }
 const decoded=await Promise.all(packed.map(unpack))
 packed.length=0
 const geometry=decoded.slice(0,4),paintData=decoded[4],weave=decoded[5]
function sculpture(canvas){
const gl=canvas.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:false})
if(!gl)return null
const program=gl.createProgram()
function shader(type,src){
 const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh)
 if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
 gl.attachShader(program,sh)
}
shader(gl.VERTEX_SHADER,`
attribute vec3 pos,normal,tint;
uniform vec4 camera,part,pose,build;uniform mat3 studio;
varying vec3 N,P,O,albedo,localN,world;
varying float seed;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
 vec3 p=pos/50., n=normal/32000.;
 O=p;world=p;albedo=tint;localN=n;
 seed=part.x;
 if(part.x< -3.5){
 vec3 a=pos/31000.;
 p=vec3(-a.x,a.z-.5,a.y);n=vec3(-n.x,n.z,n.y);O=p;localN=n;
 p.xz=rot(pose.x)*p.xz;n.xz=rot(pose.x)*n.xz;
 N=n;P=p;
 gl_Position=vec4((camera.xy+p.xy*camera.z)*vec2(camera.w,1.),-p.z,1.);
 return;
 }
 if(part.x>=0.){
 float a=6.2831853/21.*min(part.x,20.*build.y);
 float f=part.y;
 p.yz=rot(f*.28*sin(a*3.+pose.w))*p.yz;
 n.yz=rot(f*.28*sin(a*3.+pose.w))*n.yz;
 p.z+=f*(138.+42.*cos(3.*a+pose.w));
 p.y+=f*65.*sin(a*2.+pose.w);
 p.xz=rot(a)*p.xz;n.xz=rot(a)*n.xz;
 }else if(part.x> -1.5){p.z-=.5; p.y+=-49.7+part.y*155.+(1.-build.z)*1300.;}
 else if(part.x> -2.5){p.y-=part.y*120.+(1.-build.z)*1300.;}
 else {p.y-=57.-(1.-build.z)*1000.;}
 P=p;
 p.xz=rot(pose.x)*p.xz;n.xz=rot(pose.x)*n.xz;
 p.yz=rot(pose.y)*p.yz;n.yz=rot(pose.y)*n.yz;
 p.xy=rot(pose.z)*p.xy;n.xy=rot(pose.z)*n.xy;
 // All vertices stay in the STL's local frame. The camera follows the
 // centre of the first rib until the rotation axis becomes the lamp axis.
 if(seed>=0.){
 float pivot=mix((.234-mix(.318,.392,build.w))*1360.,-132.,build.x);
 p.x+=pivot*(1.-build.y);
 p.y+=22.44*(1.-build.x);
 }
 N=n;world=p/710.;
 if(part.w>.5){
 vec3 q=studio*world;gl_Position=vec4(q.xy*1.44,-q.z*1.42,1.);return;
 }
 float w=1.-p.z/1200.*build.y;
 gl_Position=vec4((camera.xy*w+p.xy*camera.z)*vec2(camera.w,1.),-p.z/mix(1360.,980.,build.x),w);
}`)
const derivatives=gl.getExtension('OES_standard_derivatives')
shader(gl.FRAGMENT_SHADER,(derivatives?'#extension GL_OES_standard_derivatives : enable\n#define FILTER_PRINT\n':'')+`
precision highp float;
varying vec3 N,P,O,albedo,localN,world;
varying float seed;
uniform vec4 part,build,pose;
uniform sampler2D yarn,depthMap;
uniform mat3 studio;
float visibility(vec3 p,float slope){
 vec3 q=studio*p;
 vec2 uv=q.xy*.72+.5;
 float z=.5-q.z*.71-.0013-.0027*(1.-slope);
 float sum=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
 vec2 enc=texture2D(depthMap,uv+vec2(float(i),float(j))/1024.).rg;
 sum+=step(z,enc.x+enc.y/255.);
 }
 return sum/9.;
}
vec3 fabric(vec2 uv){return texture2D(yarn,uv).rgb;}

float hash(vec2 x){vec3 p=fract(x.xyx*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);}
void main(){
 if(part.w>.5){
 float z=gl_FragCoord.z;float lo=fract(z*255.);
 gl_FragColor=vec4(z-lo/255.,lo,0.,1.);return;
 }
 vec3 n=normalize(N);
 if(seed< -3.5){
 vec3 axis=normalize(localN);
 vec3 weights=pow(abs(axis),vec3(5.));
 weights/=max(.001,weights.x+weights.y+weights.z);
 vec3 uv=O*8.4;
 vec3 side=fabric(uv.zy),seat=fabric(uv.xz),back=fabric(uv.xy);
 vec3 weave=side*weights.x+seat*weights.y+back*weights.z;
 vec3 bump=weights.x*vec3(0.,side.b-.5,side.g-.5)+weights.y*vec3(seat.g-.5,0.,seat.b-.5)+weights.z*vec3(back.g-.5,back.b-.5,0.);
 bump.xz=mat2(cos(pose.x),sin(pose.x),-sin(pose.x),cos(pose.x))*bump.xz;
 vec3 clothN=normalize(n+bump*.75);
 float height=O.y+.5;
 float ax=abs(O.x);
 float radius=length(O.xz);
 float arc=.197+.092*smoothstep(.097,.213,height)+.016*pow(max(0.,(.098-height)/.038),2.);
 float post=step(abs(O.z+.003),.060)*step(arc-.039,ax)*step(ax,.306)*step(height,.411);
 float ring=step(height,.065);
 float timber=max(post,ring);
 float hub=step(.304,ax)*step(length((O.zy-vec2(.094,-.19))*vec2(1.,1.07)),.056);
 vec3 L=vec3(studio[0].z,studio[1].z,studio[2].z);
 vec3 V=vec3(0.,0.,1.);
 vec3 R=normalize(vec3(.93,.23,-.48));
 float nl=max(0.,dot(n,L));
 float lit=visibility(P,nl)*smoothstep(.0,.12,nl);
 float edge=pow(1.-clamp(abs(n.z),0.,1.),3.);
 float ray=exp(-12.*pow(abs(P.x+.15-.24*sin(part.z*.73)),2.));
 float thread=clamp(.98+(weave.r-.325)*2.5,.48,1.77);
 float key=max(0.,dot(clothN,L));
 float kick=max(0.,dot(clothN,R));
 float fresnel=pow(max(0.,1.-abs(clothN.z)),2.);
 vec3 cloth=vec3(.011,.010,.009)+vec3(.068,.059,.053)*max(0.,clothN.y+.14)*(.25+.75*ray);
 cloth+=vec3(1.,.865,.71)*lit*key*(.3+.42*ray+.39*fresnel);
 cloth+=vec3(.64,.75,.89)*pow(kick,2.)*(.22+.55*fresnel);
 cloth+=vec3(.4,.35,.29)*edge*(.12+.8*lit);
 cloth*=thread*clamp(pow(albedo.r*1.95,2.),.13,1.08);
 float u=mix(ax-arc,radius,ring);
 float v=mix(height,atan(O.x,O.z),ring);
 float layer=mix(O.z,height,ring);
 float warp=noise(vec2(u*89.,v*19.))*.9;
 float grain=noise(vec2((u+layer*.42)*680.+warp,v*18.));
 float line=noise(vec2((u+layer*.4)*210.+warp,v*6.));
 float spec=pow(max(0.,dot(n,normalize(L+V))),32.);
 float shine=pow(max(0.,dot(n,normalize(R+V))),28.);
 float accent=exp(-pow(abs((P.y+.32)*7.),2.))*(.48+.52*ray);
 vec3 oak=vec3(.49,.267,.135)*(.035+.32*accent*max(0.,n.z)+lit*(.33+.84*nl)+.42*max(0.,dot(n,R)));
 oak*=.65+.36*grain+.31*line;
 oak+=vec3(.86,.74,.58)*(.48*lit*spec+.29*shine+.15*edge);
 vec3 metal=vec3(.034,.032,.029)+vec3(.68,.69,.68)*(lit*spec+.26*shine+.2*edge);
 float progress=build.w;
 float h=(height-.06)/.205;
 float slit=exp(-pow(abs(11.*(h-progress*1.55+.24)),2.));
 float highlight=smoothstep(.0,.25,progress)*(1.-smoothstep(.75,1.,progress));
 oak+=vec3(.49,.29,.145)*slit*highlight*post*(.15+.85*edge);
 vec3 body=mix(mix(cloth,oak,timber),metal,hub);
 gl_FragColor=vec4(body*(1.-.74*smoothstep(.18,.94,progress)),1.);return;
 }
 vec3 d=vec3(0.,-57.,0.)-P;
 float r=length(d);
 float face=dot(n,normalize(vec3(-.6,.7,.45)));
 float edge=pow(1.-abs(n.z),3.);
 vec2 uv=vec2(O.x+O.z*.35+seed*50.,O.y);
 float warp=noise(uv*vec2(.12,.015));
 float grain=noise(vec2(uv.x*1.8+warp*4.,uv.y*.04))*.35+noise(uv*vec2(.24,.009))*.33+.61;
 float shine=pow(max(0.,dot(n,normalize(vec3(-.4,.3,.86)))),22.);
 float light=pow(151./max(r,55.),2.8)*part.z;
 vec3 wood=vec3(.59,.28,.117)*(.09+.7*max(0.,face)) +vec3(.39,.245,.15)*shine;
 wood+=vec3(1.,.47,.155)*light*(.17+.49*edge+.25*abs(n.x)+.38*max(0.,-n.y)*smoothstep(-60.,110.,P.y));
 wood+=vec3(.91,.69,.43)*edge*(.16+.4*max(face,0.));
 wood*=grain;
 if(seed>=0.){
 float h=O.y/365.+.5;
 float opening=smoothstep(.19,.74,build.w);
 float crossGrain=O.x+.32*noise(vec2(O.x*.32,O.y*.017));
 float fibre=noise(vec2(crossGrain*1.67,O.y*.022));
 float broad=noise(vec2(crossGrain*.26,O.y*.006));
 float diffuse=max(0.,dot(n,normalize(vec3(-.65,.61,.41))));
 float soft=exp(-pow(abs((h-.28-build.w*.39)*3.35),2.));
 float highlight=pow(max(0.,dot(n,normalize(vec3(-.32,.24,.92)))),11.);
 vec3 strip=vec3(.58,.316,.146)*(.12+.67*diffuse+.29*soft)*(.68+.38*fibre+.33*broad);
 strip+=vec3(.68,.49,.28)*(.24*highlight+.36*edge*soft);
 strip*=opening;
 wood+=vec3(.48,.26,.113)*grain*(1.-build.y)*(.45+.47*abs(n.z));
 wood=mix(strip,wood,build.x);
 }
 wood+=vec3(.019,.01,.006)*noise(O.xy*2.);
 if(seed<0.&&seed> -2.5){
 // Local millimetres. Suppress unresolved grooves before they turn into moire.
 float top=step(.5,abs(localN.y));
 float tracks=mix(O.y/.20,(O.x*.707+O.z*.707)/.42,top);
 float weight=1.;
 #ifdef FILTER_PRINT
 weight=1.-smoothstep(.26,.73,fwidth(tracks));
 #endif
 float grooves=sin(tracks*6.283185)*weight;
 float variation=noise(O.xz*.064+O.y*.12)-.5;
 float tooth=noise(O.xz*1.41+O.y*2.11)-.5;
 vec3 L=vec3(studio[0].z,studio[1].z,studio[2].z);
 vec3 lobe=normalize(L+vec3(0.,0.,1.));
 float cosine=max(0.,dot(n,L));
 float shade=visibility(world,cosine);
 float highlight=pow(max(0.,dot(n,lobe)),19.);
 float rad=length(O.xz);
 float ribAngle=atan(O.z,O.x)*21.;
 float recess=(1.-smoothstep(.0,.36,part.y))*(1.-smoothstep(2.,14.,abs(rad-(seed> -1.5?90.:103.))));
 float contact=recess*pow(.5+.5*cos(ribAngle),3.);
 float warm=part.z*pow(130./max(100.,r),1.8);
 float edgeLight=pow(max(0.,dot(n,normalize(vec3(.8,.04,-.55)))),4.);
 vec3 diffuse=vec3(.12,.124,.13)+vec3(.46,.44,.42)*cosine*shade;
 diffuse+=vec3(.18,.20,.23)*edgeLight+vec3(.22,.2,.18)*highlight*shade;
 diffuse+=vec3(1.,.62,.34)*warm*(.16+.44*max(0.,dot(normalize(d),localN)));
 diffuse+=vec3(.12,.078,.04)*recess*part.z;
 wood=diffuse*(1.-.37*contact)*(.97+.085*variation+.067*tooth+.065*grooves);
 }
 if(seed< -2.5)wood=mix(vec3(.29,.24,.21),vec3(1.,.97,.75)+n.z*.24,part.z);
 gl_FragColor=vec4(wood,1.);
}`)
gl.linkProgram(program)
if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
gl.useProgram(program)
const uniforms=['camera','part','pose','build'].map(x=>gl.getUniformLocation(program,x))
const attrs=['pos','normal'].map(x=>gl.getAttribLocation(program,x))
function sphere(){
 let v=[]
 function push(i,j){
 const a=i*Math.PI/24,b=j*Math.PI/24,u=[Math.cos(a)*Math.sin(b),Math.cos(b),Math.sin(a)*Math.sin(b)]
 v.push(...u.map(x=>x*2330),...u.map(x=>x*32000))
 }
 for(let i=0;i<48;i++)for(let j=0;j<24;j++){
 push(i,j);push(i+1,j);push(i,j+1);push(i+1,j);push(i+1,j+1);push(i,j+1)
 }
 return new Int16Array(v)
}
const models=[...geometry,sphere()].map(data=>{
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
 return {buf,count:data.byteLength/12}
})
const location=gl.getAttribLocation(program,'tint'),paint=gl.createBuffer()
gl.bindBuffer(gl.ARRAY_BUFFER,paint);gl.bufferData(gl.ARRAY_BUFFER,paintData,gl.STATIC_DRAW)
// Store height and slopes in one repeating texture. Mipmaps filter individual fibres at distance.
const yarn=gl.createTexture()
gl.bindTexture(gl.TEXTURE_2D,yarn)
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([83,128,128,255]))
{
 const n=1024,data=new Uint8ClampedArray(n*n*4)
 const height=(x,y)=>weave[(y&1023)*n+(x&1023)]
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 const k=4*(n*y+x)
 data[k+3]=255;data[k]=height(x,y)
 data[k+1]=128+1.6*(height(x-2,y)-height(x+2,y))
 data[k+2]=128+1.6*(height(x,y-2)-height(x,y+2))
 }
 gl.bindTexture(gl.TEXTURE_2D,yarn)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(data.buffer))
 gl.generateMipmap(gl.TEXTURE_2D)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 const ext=gl.getExtension('EXT_texture_filter_anisotropic')
 if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
}

// Orthographic studio key. Render the moving chair from the light before the camera pass.
const lampProgram=gl.createProgram()
function stageShader(type,src){
 const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh)
 if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
 gl.attachShader(lampProgram,sh)
}
stageShader(gl.VERTEX_SHADER,`attribute vec3 pos;
 uniform float yaw;uniform mat3 studio;
 void main(){
 vec3 a=pos/31000.;vec3 p=vec3(-a.x,a.z-.5,a.y);
 p.xz=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*p.xz;
 vec3 q=studio*p;gl_Position=vec4(q.xy*1.44,-q.z*1.42,1.);
 }`)
stageShader(gl.FRAGMENT_SHADER,`precision highp float;
 void main(){float d=gl_FragCoord.z;float low=fract(d*255.);gl_FragColor=vec4(d-low/255.,low,0.,1.);}`)
gl.linkProgram(lampProgram)
if(!gl.getProgramParameter(lampProgram,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(lampProgram))
const frame=gl.createFramebuffer(),depth=gl.createRenderbuffer(),map=gl.createTexture()
gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,map)
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1024,1024,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST)
gl.bindFramebuffer(gl.FRAMEBUFFER,frame);gl.bindRenderbuffer(gl.RENDERBUFFER,depth)
gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,1024,1024)
gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth)
gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,map,0)
gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0)
gl.uniform1i(gl.getUniformLocation(program,'depthMap'),1)
const unit=a=>a.map(v=>v/Math.hypot(...a)),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const axis=gl.getAttribLocation(lampProgram,'pos'),yaw=gl.getUniformLocation(lampProgram,'yaw')
const mat1=gl.getUniformLocation(lampProgram,'studio'),mat2=gl.getUniformLocation(program,'studio')
function shadows(angle,time){
 const z=unit([-.83,.68,-.28+.23*Math.sin(time*.54)]),x=unit(cross([0,1,0],z)),y=cross(z,x)
 const matrix=[0,1,2].flatMap(i=>[x[i],y[i],z[i]])
 gl.bindFramebuffer(gl.FRAMEBUFFER,frame);gl.viewport(0,0,1024,1024)
 gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 gl.useProgram(lampProgram);gl.uniformMatrix3fv(mat1,false,matrix);gl.uniform1f(yaw,angle)
 gl.bindBuffer(gl.ARRAY_BUFFER,models[3].buf);gl.enableVertexAttribArray(axis);gl.vertexAttribPointer(axis,3,gl.SHORT,false,12,0)
 gl.drawArrays(gl.TRIANGLES,0,models[3].count);gl.disableVertexAttribArray(axis)
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.clearColor(0,0,0,0)
 gl.useProgram(program);gl.uniformMatrix3fv(mat2,false,matrix)
}
gl.enable(gl.DEPTH_TEST)
return (x,y,size,turn,tilt,roll,spread,t,light,B)=>{
 if(B.leave<1)shadows(B.angle,t)
 if(B.fit>0){
 const z=unit([-.74+.13*Math.sin(t),.68,.38]),a=unit(cross([0,1,0],z)),b=cross(z,a)
 gl.uniformMatrix3fv(mat2,false,[0,1,2].flatMap(i=>[a[i],b[i],z[i]]))
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0)
 gl.bindFramebuffer(gl.FRAMEBUFFER,frame);gl.viewport(0,0,1024,1024)
 gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 gl.uniform4f(uniforms[2],turn,tilt,roll,t)
 gl.uniform4f(uniforms[3],B.free,B.fan,B.fit,B.trace)
 gl.disableVertexAttribArray(location);gl.bindBuffer(gl.ARRAY_BUFFER,models[0].buf)
 attrs.forEach((a,k)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.SHORT,false,12,k*6)})
 for(let i=0;i<21;i++){
 gl.uniform4f(uniforms[1],i,spread,light,1);gl.drawArrays(gl.TRIANGLES,0,models[0].count)
 }
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.clearColor(0,0,0,0)
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,map);gl.activeTexture(gl.TEXTURE0)
 }
 gl.viewport(0,0,canvas.width,canvas.height)
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 gl.uniform4f(uniforms[0],(x*2-innerWidth)/innerHeight,1-y*2/innerHeight,size/innerHeight/200,innerHeight/innerWidth)
 gl.uniform4f(uniforms[2],turn,tilt,roll,t)
 gl.uniform4f(uniforms[3],B.free,B.fan,B.fit,B.trace)
 for(const index of [3,0,1,2,4]){
 const {buf,count}=models[index],j=index===3?4:index===4?3:index
 if(j===4){
 if(B.leave>=1)continue
 gl.bindBuffer(gl.ARRAY_BUFFER,paint);gl.enableVertexAttribArray(location);gl.vertexAttribPointer(location,3,gl.UNSIGNED_BYTE,true,0,0)
 gl.uniform4f(uniforms[0],(B.x*2-innerWidth)/innerHeight,1-B.y*2/innerHeight,2*B.size/innerHeight,innerHeight/innerWidth)
 gl.uniform4f(uniforms[2],B.angle,0,0,t)
 }else{
 gl.disableVertexAttribArray(location)
 if(B.trace===0||j>0&&B.fit===0)continue
 gl.uniform4f(uniforms[0],(x*2-innerWidth)/innerHeight,1-y*2/innerHeight,size/innerHeight/200,innerHeight/innerWidth)
 gl.uniform4f(uniforms[2],turn,tilt,roll,t)
 }
 
 gl.bindBuffer(gl.ARRAY_BUFFER,buf)
 attrs.forEach((a,k)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.SHORT,false,12,k*6)})
 for(let i=0;i<(j?1:1+Math.ceil(20*B.fan));i++){
 
 gl.uniform4f(uniforms[1],j?-j:i,spread,j===4?t*.97:light,0)
 gl.drawArrays(gl.TRIANGLES,0,count);gl.disable(gl.SCISSOR_TEST)
 }
 
 }
}
}

// A single note changes its overtones as the materials change.
let audio,bus,voices=[],filter
const sound=document.querySelector('#sound')
sound.onclick=async()=>{
 if(!audio){
 audio=new AudioContext()
 bus=audio.createGain();bus.gain.value=0;bus.connect(audio.destination)
 filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=420;filter.connect(bus)
 ;[55,82.41,110,164.81,220,277.18,329.63,493.88,659.25].forEach((hz,i)=>{
 const osc=audio.createOscillator(),gain=audio.createGain(),pan=audio.createStereoPanner()
 osc.type=i<4?'triangle':'sine';osc.frequency.value=hz
 pan.pan.value=Math.sin(i*4)*.67;gain.gain.value=0
 osc.connect(gain).connect(pan).connect(filter);osc.start()
 voices.push({osc,gain})
 })
 }
 await audio.resume()
 const on=sound.getAttribute('aria-pressed')!=='true'
 bus.gain.setTargetAtTime(on?.32:0,audio.currentTime,.22)
 sound.setAttribute('aria-pressed',on)
}
function score(){
 if(!audio||sound.getAttribute('aria-pressed')==='false')return
 const time=audio.currentTime
 filter.frequency.setTargetAtTime(380+Math.abs(v)*6700+190*Math.cos(s*1.6),time,.13)
 voices.forEach(({gain,osc},i)=>{
 const amp=(.51+.49*Math.sin(t*.52+i*2+s*1.6))*(i<4?.14:.074)
 gain.gain.setTargetAtTime(amp,time,.23)
 osc.detune.setTargetAtTime(3*Math.sin(i+t*.3)+v*130,time,.15)
 })
}
function airflow(amount){
 const c=$('#wind').getContext('2d')
 c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H)
 if(amount<=0)return
 const width=Math.min(W*1.04,H*1.94)*(small?1.16:1)
 for(let i=0;i<22;i++){
 const a=i/22
 c.beginPath()
 for(let j=0;j<=135;j++){
 const x=W*j/135,u=(x-W/2)/width
 const roof=.122*Math.exp(-Math.pow((u+.065)*4.8,2))
 const tail=Math.exp(-Math.pow((u+.48)*7,2))
 const wave=.012*Math.sin(13*u+t*2+i*.14)+.022*tail*Math.sin(40*u+t*3+i*.09)
 const deflect=.085*my*Math.exp(-Math.pow((x/W-.5-mx)*6,2))
 const y=H*.57-width*(.055+roof+.118*a+wave+deflect+.02*Math.sin(5*u+i*.06+t))
 c.lineTo(x,y)
 }
 c.strokeStyle='rgba(255,163,86,'+(.42*amount*Math.sin(a*Math.PI))+')'
 c.lineWidth=.85;c.setLineDash([width*(.11+.16*a),width*(.32+.15*a)])
 c.lineDashOffset=t*width*(.25+.035*a)+i*6+s*width*.9;c.stroke()
 }
}


const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s)
const motion=matchMedia('(prefers-reduced-motion: reduce)')
function reading(){location.replace('gallery.html')}
if(motion.matches)reading()
motion.onchange=()=>{if(motion.matches)reading()}
let model
try{model=sculpture($('#wood'))}catch(e){console.error(e)}
if(!model){reading();return}
$("#wood").addEventListener("webglcontextlost",reading)
const clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,v)=>a+(b-a)*v
let W,H,M,D,small,goal=0,s=0,v=0,t=0,px=0,py=0,mx=0,my=0,drag=null,spin=0,rot=0,auto=false,seek=null
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Oslo',hour:'2-digit',minute:'2-digit',second:'2-digit'})
function updateTime(){$('time').textContent=clock.format(new Date())}
setInterval(updateTime,1000);updateTime()
function resize(){
 W=innerWidth;H=innerHeight;small=W/H<.8;M=Math.min(W,H);D=Math.min(devicePixelRatio,small?1.35:1.6,2000/Math.max(W,H))
 all('canvas').forEach(c=>{c.width=W*D;c.height=H*D})
}
resize();addEventListener('resize',resize)
const dust=Array.from({length:430},(_,i)=>[Math.random(),Math.random(),Math.random(),Math.random()*6.28])
function orbit(id,x,y,r,phase,last){
 const c=$(id).getContext('2d')
 c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H)
 c.save();c.translate(x,y);c.rotate(-.39+my*.13)
 c.globalCompositeOperation='lighter'
 for(let j=0;j<(last?58:3);j++){
 const a=phase*.23+j*.078
 c.beginPath();c.ellipse(0,0,r*(1+j*.004),r*(.39+.14*Math.sin(a)),last?j*.038+Math.sin(phase*.2)*.25:j*.085,0,Math.PI*2)
 c.strokeStyle=last?'#ed853b56':'#ffbc7238';c.lineWidth=.65;c.stroke()
 if(!last){const q=a*2+j*2.1;c.save();c.rotate(j*.085);c.beginPath();c.arc(Math.cos(q)*r*(1+j*.004),Math.sin(q)*r*(.39+.14*Math.sin(a)),j===1?3:1.5,0,7);c.fillStyle='#ffbf7a';c.fill();c.restore()}
 }
 c.restore()
 for(const [u,w,k,a] of dust){
 const X=(u*W+Math.sin(a+t*.26)*18+mx*k*34+W)%W,Y=((w*H-t*(2+k*6)-s*k*80+my*k*28)%H+H)%H
 c.globalAlpha=(.22+.15*Math.sin(t+a))*k;c.fillStyle='#ffc07b';c.fillRect(X,Y,1+k,1+k)
 }
 c.globalAlpha=1
}
// Film frames 1–1200 at 30 fps. The native video clock drives Play. Scrolling can seek in either direction.
const feature=$('#feature'), quality=$('#resolution')
const filmStart=5.59,filmEnd=11,duration=1360/30,drive=25.5,pace=(filmEnd-filmStart)/51.5
const exit=filmStart+drive*pace,after=(filmEnd-exit)/(duration-drive)
const seconds=()=>Math.min(duration-1/30,Math.max(0,s<exit?(s-filmStart)/pace:drive+(s-exit)/after))
const position=sec=>sec<drive?filmStart+sec*pace:exit+(sec-drive)*after
const filmTime=()=>20+seconds()
const formats=[720,1080,2160]
let level=small||navigator.connection?.saveData?0:W>=2200?2:1
let failed=false, switching=false, requested=false, playing=false, revision=0, lastCredit=-1
function loadMovie(){
 const token=++revision
 requested=true;switching=true;playing=false;failed=false
 $('#movie-error').hidden=true
 feature.pause()
 quality.textContent=['720p','HD','4K'][level]
 quality.title='Switch to '+['HD','4K','720p'][level]
 quality.setAttribute('aria-label',quality.title)
 feature.preload='auto'
 feature.onloadedmetadata=()=>{
  if(token!==revision)return
  switching=false
  if(filmTime()>0)feature.currentTime=filmTime()
 }
 feature.onerror=()=>{
  if(token!==revision)return
  if(level){level--;loadMovie();return}
  switching=false;failed=true;playing=false;$('#movie-error').hidden=false
 }
 feature.src='media/film-'+formats[level]+'.mp4#t=20'
 feature.load()
}
quality.onclick=()=>{level=(level+1)%3;loadMovie()}
function pauseMovie(){
 if(!feature.paused)feature.pause()
 playing=false
}
function syncFrame(){
 if(!requested||switching||failed||playing||feature.seeking||feature.readyState<1)return
 const target=filmTime()
 if(Math.abs(feature.currentTime-target)>.015)feature.currentTime=target
}
feature.addEventListener('seeked',syncFrame)
function runMovie(){
 if(!requested&&(goal>4.18||s>4.18))loadMovie()
 const native=auto&&seek===null&&s>=filmStart&&s<filmEnd&&!failed
 if(!native){
  if(playing)pauseMovie()
  if(s>4.93||goal>4.93)syncFrame()
 }else if(!switching&&!playing&&feature.readyState>=1){
  if(Math.abs(feature.currentTime-filmTime())>.07)feature.currentTime=filmTime()
  playing=true
  const token=revision
  feature.play().catch(error=>{
   if(token!==revision||!playing||error.name==='AbortError')return
   if(!feature.muted){feature.muted=true;feature.play().catch(stopPlay)}
   else stopPlay()
  })
 }
 const audible=$('#sound').getAttribute('aria-pressed')==='true'
 feature.muted=!audible
 if(typeof bus!=='undefined'&&bus&&audible){
  bus.gain.setTargetAtTime(playing?.012:.32,audio.currentTime,.17)
 }
}
const creditList=[
 ['Student project · Fusion 360','Fausa Performance Wheels','I drew five spokes and built a 20-inch wheel in Fusion 360. The openings let air reach the brakes.'],
 ['Student project · NTNU Gjøvik','Porsche GT Concept','I stretched the bonnet to make room for a front engine. Could I keep the silhouette recognisably Porsche?'],
 ['Porsche GT Concept','Taking shape.','From the Rhino surface model to a hand-finished scale model.'],
 ['Client work · Digital twin','Goalkeeper glove.','A goalkeeper glove manufacturer asked me to turn a physical sample into a 3D model. I built working finger joints for the product launch.']
]
function showMovie(){
 const sec=seconds()
 const gloveStart=small?36.95:40.75; const part=sec<10.1?0:sec<28.8?1:sec<gloveStart?2:3
 if(lastCredit!==part){
  lastCredit=part
  ;['#project-type','#project-name','#project-line'].forEach((id,i)=>$(id).textContent=creditList[part][i])
 }
 const mask=ease(4.94,filmStart),end=ease(11.07,11.94)
 show('#journey',s>4.94&&s<11.94); document.body.classList.toggle('film-active',s>4.94&&s<11.94)
 $('#journey').style.clipPath='inset('+100*(1-mask)+'% 0 0)'
 move('#journey',0,-H*end)
 const heading=$('#film-credit > div')
 const from=[0,10.1,28.8,gloveStart][part],to=[10.1,28.8,gloveStart,46][part]
 const visibility=small?1:Math.min(1,(sec-from+.08)/.55,(to-sec)/.5)
 heading.style.opacity=part===2&&!small?0:Math.max(0,visibility)
 $('#film-credit').classList.toggle('last-project',part===3)
}
function ease(a,b){const p=clamp((s-a)/(b-a));return p*p*(3-2*p)}
function move(el,x=0,y=0,r=0,k=1){
 if(typeof el==='string')el=$(el)
 el.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+r+'deg) scale('+k+')'
}
function show(id,on){const el=$(id);el.style.visibility=on?'visible':'hidden';el.inert=!on}
function slide(id,p){const el=$(id);el.style.translate=(p*115)+'vw 0';el.inert=Math.abs(p)>.55}
function iris(id,p,x,y){$(id).style.clipPath=p>=1?'none':'circle('+p*Math.hypot(W,H)+'px at '+x+'px '+y+'px)'}
function draw(){
 const focus=ease(.08,.88),leave=ease(1.39,1.91),free=ease(1.33,1.9),fan=ease(1.91,2.55),fit=ease(2.22,2.74)
 const spread=ease(2.87,3.42)-ease(3.5,3.98),right=ease(2.78,3.45),align=ease(3.48,3.98)
 const B={free,leave,fan,fit,trace:ease(.87,1.43)}
 const pull=ease(4.22,4.65),pass=ease(4.94,5.59)
 const ph=Math.min(H*(small?.537:.80),W*(small?1.2:.69))
 const px=W*(small?.5:.713),py=small?H*.347+ph*.5:H*.5
 const targetX=px-ph*.045,targetY=py-ph*.316
 show('#room',s<4.59||s>11)
 $('#room').classList.toggle('closing',s>11)
 if(s<4.59){
 const macro=ease(.05,.51)-ease(.51,.88)
 B.angle=(.55+.14*Math.sin(t*.64)+mx*.38+rot)*(1-focus)
 const close=ease(.73,1.12)-ease(1.15,1.74)
 B.size=mix(Math.min(W*(small?.72:.52),H*(small?.32:.675)),Math.min(2.85*H,4.1*W),focus)+macro*Math.min(1.8*H,2.3*W)+close*Math.min(4.65*H,7.9*W)
 const followX=B.size*close*(.014+.035*B.trace),followY=B.size*close*(.034-.057*B.trace)
 B.x=W*.5+followX+B.size*(.234*focus+.14*macro)+leave*(W+.25*B.size)
 B.y=H*.5+followY-B.size*(.3375*focus-.172*macro)
 const stage=small?Math.min(.66*W,.31*H):Math.min(.334*W,.65*H)
 const x=mix(followX+W*(.5+(small?0:.215)*(ease(1.31,1.86)-ease(1.99,2.49)+right))+mx*13*fan,W*(small?.5:.703),align)
 const y=mix(followY+H*(.5+(small?.187:0)*(ease(1.31,1.86)-ease(1.99,2.49)+right))+Math.sin(t*.92)*6*fan,H*(small?.635:.5),align)
 const size=mix(mix(B.size*(400/1360),stage,free)*(1-.25*spread),Math.min(H*.58,W*.59),align)
 const tilt=(.39+my*.36+.12*Math.sin(t*.53))*fan*(1-align)+.079*align
 const roll=.105*(1-free)-.09*free*(1-fan)+(-.36+mx*.23+Math.sin(t*.4)*.11)*fan*(1-align)+spread*.47
 const power=ease(2.39,2.77)*(1-.78*ease(3.9,4.24))
 model(x,y,size,-Math.PI/2-.38*ease(1.22,1.84)+fan*(Math.sin(rot+t*.13)*.75+mx*.35+1.5*(s-1.72)-2.14)+ease(2.42,2.78)*(rot-Math.sin(rot)),tilt,roll,spread*.91,t*.65,power*(1.13+.14*Math.sin(t)),B)
 $('#room').style.setProperty('--temp',free)
 $('#room').style.setProperty('--glow',power*(.73+.09*Math.sin(t)))
 $('#room').style.setProperty('--lampX',x+'px')
 $('#room').style.setProperty('--lampY',y+size*.13+'px')
 if(s>1.32)orbit('#dust',x,y,size*.9,t+s*4,false)
 $('#dust').style.clipPath='circle('+ease(1.8,2.54)*(1-align)*110+'% at 50% 50%)'
 Object.assign($('#halo').style,{left:x+Math.sin(roll)*size*.14+'px',top:y+Math.cos(tilt)*size*.14+'px',width:size*.84*power+'px',height:size*.84*power+'px'})
 $("#room").style.setProperty('--hide',ease(.02,.18)*51+'%');$("#name").style.setProperty("--lift",10*(1-free)+"vh");const out=ease(0,.66)-ease(2.14,2.55)+ease(2.83,3.37)
 move('h1 span',-out*W*.86-mx*10,-out*H*.33-my*6,-out*14)
 move('h1 em',out*W*.86-mx*10,out*H*.33-my*6,-out*14)
 for(const id of ['#role','#oslo','#hint','#mark'])move(id,0,(id==='#role'||id==='#oslo'?-1:1)*H*.41*ease(0,.43))
 slide('#ribs',-1+ease(1.53,1.86)-ease(1.98,2.36))
 slide('#built',-1+ease(2.8,3.34)-ease(3.64,4.03))
 move('#lampcredit',0,H*.4*(1-ease(2.05,2.49)+ease(2.87,3.36)))
 }

 // Register the shade in the photograph with the model, then pull back to the stand.
 const wheel=ease(4.94,5.59),zoom=ease(5.85,6.68),line=ease(6.83,7.69)
 const reveal=ease(3.94,4.25),open=ease(4.12,4.55)
 show('#eye',s>3.94&&s<5.59)
 if(s>3.94&&s<5.59){
 const img=$('#eye img'),h=mix(Math.min(H*.58,W*.59)*3.16,ph,pull)
 const cx=mix(W*(small?.5:.703),targetX,pull),cy=mix(H*(small?.635:.5),targetY,pull)
 Object.assign(img.style,{height:h+'px',width:h*.75+'px',left:cx-h*.33+'px',top:cy-h*.184+'px'})
 // Trace the original silhouette in the 1200 x 1600 fair photograph.
 const contour=[[.026,.022],[.028,.053],[.034,.073],[.153,.072],[.184,.075],[.207,.087],[.24,.115],[.258,.126],[.277,.13],[.3,.125],[.319,.111],[.334,.085],[.342,.04],[.343,.02]]
 const left=[],right=[]
 for(const [row,extent] of contour){
 const dy=(row-.184)*h,dyFull=(row-.026)/.317*H
 const y=mix(cy+dy,dyFull,open)
 const w=h*extent*reveal
 left.push(mix(cx-w,0,open)+'px '+y+'px')
 right.unshift(mix(cx+w,W,open)+'px '+y+'px')
 }
 $('#eye').style.clipPath=open>=1?'none':'polygon('+left.concat(right).join(',')+')' 
 slide('#eye article',-1+ease(4.34,4.67))
 move('#eye',0,-H*pass)
 }
 runMovie()
 showMovie()
 const end=ease(11.07,11.94)
 show('#end',s>11.07)
 if(s>11.07){
 const size=small?W*1.52:Math.min(W*1.15,H*1.88)
 const x=small?W*.76:W*.987,y=(small?H*.997:H*.46)+H*(1-end)+size*.62*(1-end)
 const glow=(.44+.06*Math.sin(t*.69))*end
 model(x,y,size,t*.068+rot+mx*.24,.19+my*.13,-.48+.19*end,0,t*.65,glow,{leave:1,fit:1,free:1,trace:1,fan:1})
 $('#room').style.setProperty('--glow',glow)
 $('#room').style.setProperty('--lampX',x+'px')
 $('#room').style.setProperty('--lampY',y+'px')
 $('#end').style.clipPath='inset('+100*(1-end)+'% 0 0)'
 move('#end',0,H*(1-end))
 }
 $('footer input').value=s
 $('footer input').style.setProperty('--p',s/12*100+'%')
 $('#open-notes').hidden=s>11.15;$('#next').textContent=s<.2?'Scroll to begin ↓':s>11.6?'Back to start ↑':'Continue ↓'
}

const nav=$('nav'),play=$('#play'),bar=$('footer input')
function menu(open){
 nav.classList.toggle('open',open);nav.inert=!open
 $('#menu').setAttribute('aria-expanded',open);$('#menu b').textContent=open?'−':'+'
 $('#stage').inert=open
 if(open)stopPlay()
}
$('#menu').onclick=()=>menu(nav.inert)
function stopPlay(){pauseMovie();auto=false;seek=null;play.textContent='▶  Play';play.setAttribute('aria-label','Play the journey')}
function go(n){menu(false);stopPlay();seek=n}
all('[data-go]').forEach(btn=>btn.onclick=()=>go(+btn.dataset.go))
const notes=$('#notes'),noteCopy=$('#case-copy')
function caseNumber(){return s<5.25?0:s<filmStart+10.1*pace?1:seconds()<36.95?2:3}
$('#open-notes').onclick=()=>{
 stopPlay();v=0;sync(s)
 noteCopy.replaceChildren($('#case-'+caseNumber()).content.cloneNode(true))
 noteCopy.querySelector('h2').id='case-title'
 notes.showModal();notes.scrollTop=0;document.documentElement.classList.add('reading')
}
$('#close-notes').onclick=()=>notes.close()
notes.onclose=()=>{document.documentElement.classList.remove('reading');sync(s);$('#open-notes').focus({preventScroll:true})}
notes.onclick=e=>{if(e.clientX<notes.getBoundingClientRect().left)notes.close()}
const stops=[.5,1.24,1.9,2.75,3.44,4.72,5.61,6.44,7.25,7.82,8.29,9.34,9.87,10.69,12]
$('#next').onclick=()=>go(s>11.6?0:stops.find(n=>n>s+.14)??12)
play.onclick=()=>{
 if(auto){stopPlay();return}
 menu(false);stopPlay()
 if(s>11.9)seek=0
 auto=true;play.textContent='Ⅱ  Pause';play.setAttribute('aria-label','Pause the journey')
}
// Allocate scroll distance to the readable part of each shot. Keep video time and the seek bar linear.
const holds=[[1.86,1.98,1.5,8],[3.34,3.64,1.5,8.5],[4.67,4.94,1.65,8],[5.6,6.61,1.1,0],[6.7,8.25,1.15,0],[8.94,10.28,1.1,0],[10.36,11,1.7,0]]
function travel(n){return n*20.5/12+holds.reduce((sum,[a,b,weight])=>sum+weight*clamp((n-a)/(b-a)),0)}
const span=travel(12)
document.body.style.height=(span+1)*100+(CSS.supports('height','1svh')?'svh':'vh')
function fromScroll(fraction){
 let lo=0,hi=12
 for(let i=0;i<23;i++){const mid=(lo+hi)*.5;if(travel(mid)<fraction*span)lo=mid;else hi=mid}
 return fraction===1?12:fraction===0?0:(lo+hi)*.5
}
function sync(n){goal=n;scrollTo(0,travel(n)/span*(document.documentElement.scrollHeight-H))}
bar.oninput=()=>{stopPlay();sync(+bar.value)}
addEventListener('keydown',e=>{
 if(notes.open)return
 if(e.key==='Escape'){menu(false);stopPlay()}
 if(e.target===bar)return
 if(e.key==='ArrowRight')$('#next').click()
 else if(e.key==='ArrowLeft')go([...stops].reverse().find(n=>n<s-.1)??0)
 else if(['PageDown','PageUp','ArrowUp','ArrowDown','Home','End',' '].includes(e.key))stopPlay()
})
for(const type of ['wheel','touchstart'])addEventListener(type,e=>{if(!e.target.closest('header'))stopPlay()},{passive:true})
const wood=$('#wood')
wood.onpointerdown=e=>{drag=e.clientX;wood.setPointerCapture(e.pointerId)}
addEventListener('pointermove',e=>{
 px=e.clientX/W-.5;py=e.clientY/H-.5
 if(drag!==null){const dx=(e.clientX-drag)*.009;rot+=dx;spin=dx*.68;drag=e.clientX}
})
wood.onlostpointercapture=()=>drag=null
let last=performance.now()
function loop(now){
 if(notes.open){last=now;requestAnimationFrame(loop);return}
 const dt=Math.min(.06,(now-last)/1000),f=dt*60
 last=now;t+=dt
 const fromClock=auto&&seek===null&&s>=filmStart&&s<filmEnd&&!failed
 if(fromClock){
  v=0
  if(playing&&!feature.seeking&&!switching){
   s=feature.ended?filmEnd:Math.min(filmEnd,position(Math.max(0,feature.currentTime-20)))
  }
  sync(s)
 }else if(seek!==null){
 const delta=seek-goal
 if(Math.abs(delta)<.012){sync(seek);seek=null}
 else sync(goal+Math.sign(delta)*Math.min(Math.abs(delta)*.12*f,dt*4.6))
 }else if(auto){
 const hold=holds.find(([a,b,,time])=>time&&goal>=a&&goal<b)
 const speed=hold?(hold[1]-hold[0])/hold[3]:goal>=11&&goal<11.07?.0175:(s>4.57&&s<4.99?.074:s>.33&&s<.62?.114:s>2.5&&s<2.89?.106:s>8.17&&s<9.37?.139:s>9.8&&s<11.1?.26:.185)
 sync(Math.min(12,goal+dt*speed))
 if(goal>=12)stopPlay()
 }else goal=fromScroll(clamp(scrollY/(document.documentElement.scrollHeight-H)))
 if(!fromClock)for(let n=0;n<Math.ceil(f);n++){
 const h=f/Math.ceil(f)
 const error=goal-s
 const limit=s<2.78||s>3.65&&s<5.5?.031:.063
 v=(v+Math.tanh(error*.052/(limit*.45))*limit*.45*h)*Math.pow(.69,h)
 s=Math.min(12,Math.max(0,s+v*h))
 }
 if(Math.abs(goal-s)+Math.abs(v)<.0001){s=goal;v=0}
 mx+=(px-mx)*(1-.92**f);my+=(py-my)*(1-.92**f)
 if(drag===null){rot+=spin*f;spin*=.921**f}
 draw();score();requestAnimationFrame(loop)
}
const routes={'#wheels':5.61,'#gt':7.25,'#process':9.34,'#twin':10.69,'#contact':12,'#finland':4.72,'#lamp':2.78}
function route(){
 if(routes[location.hash]!==undefined){
  stopPlay();s=routes[location.hash];v=0;sync(s)
 }
}
addEventListener('hashchange',route)
addEventListener('visibilitychange',()=>{if(document.hidden&&auto)stopPlay()})
route()
document.getElementById('loading').remove();if(model)requestAnimationFrame(loop)

}catch(error){console.error(error);location.replace('gallery.html')}
})()

