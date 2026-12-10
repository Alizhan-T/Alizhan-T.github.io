import{r as P,j as ie}from"./react-runtime-D8nDix1J.js";import{u as ye,d as Me}from"./index-aHcgCYPC.js";import"./index-DnC4bF5A.js";const X=["const","async","=>","return","struct","0101","swift","git","type","await","void","fn()","const app = init();","async () => {}","return true;","::vec3"],se='"JetBrains Mono", ui-monospace, monospace',be=`
  attribute vec2 aPos;
  attribute vec2 aUv;
  attribute vec3 aBasePos;
  attribute float aSeed;
  attribute float aGlyph;
  attribute float aSize;

  uniform mat4 uModelView;
  uniform mat4 uProjection;
  uniform float uTime;
  uniform float uSizeScale;
  uniform vec2 uPointer;
  uniform float uMouseReact;

  varying vec2 vUv;
  varying float vAlpha;
  varying float vAccent;

  void main() {
    float h1 = fract(sin(aSeed * 127.1 + 1.3) * 43758.5453);
    float h2 = fract(sin(aSeed * 311.7 + 5.7) * 43758.5453);
    float h3 = fract(sin(aSeed * 74.7 + 11.1) * 43758.5453);

    vec3 pos = aBasePos;
    pos.x += sin(uTime * (0.28 + h1 * 0.34) + h2 * 19.0) * 0.52;
    pos.y += cos(uTime * (0.24 + h2 * 0.28) + h3 * 13.0) * 0.42;
    pos.z += sin(uTime * (0.18 + h3 * 0.22) + h1 * 27.0) * 0.35;

    if (uMouseReact > 0.001) {
      vec3 cursorWorld = vec3(uPointer.x * 5.2, uPointer.y * 2.9, 1.4);
      vec3 delta = pos - cursorWorld;
      float dist = length(delta);
      float push = smoothstep(3.6, 0.35, dist) * 1.15 * uMouseReact;
      pos += normalize(delta + vec3(0.0001)) * push;
      pos.x -= uPointer.x * 0.45 * uMouseReact;
      pos.y -= uPointer.y * 0.26 * uMouseReact;
    }

    vec4 mvCenter = uModelView * vec4(pos, 1.0);
    mvCenter.xy += aPos * (aSize * uSizeScale);

    float col = mod(aGlyph, 4.0);
    float row = floor(aGlyph / 4.0);
    vUv = (aUv + vec2(col, 3.0 - row)) / 4.0;

    float viewDist = -mvCenter.z;
    float depthFade = smoothstep(18.0, 4.5, viewDist) * smoothstep(0.6, 1.9, viewDist);
    float twinkle = 0.84 + 0.16 * sin(uTime * 1.6 + h1 * 37.0);

    vAlpha = depthFade * twinkle;
    vAccent = h3;

    gl_Position = uProjection * mvCenter;
  }
`,Pe=`
  precision mediump float;

  uniform sampler2D uAtlas;
  uniform float uOpacity;
  uniform float uLightMode;

  varying vec2 vUv;
  varying float vAlpha;
  varying float vAccent;

  void main() {
    vec4 tex = texture2D(uAtlas, vUv);
    float glyphAlpha = smoothstep(0.08, 0.85, tex.a);
    float modeOpacity = mix(uOpacity, 0.56, uLightMode);
    float alpha = clamp(glyphAlpha * vAlpha * modeOpacity, 0.0, 0.78);
    if (alpha < 0.02) discard;

    vec3 darkBlue = vec3(0.16, 0.58, 1.0);
    vec3 darkCyan = vec3(0.36, 0.82, 1.0);
    vec3 darkIce = vec3(0.75, 0.92, 1.0);
    vec3 darkTint = mix(darkBlue, darkCyan, vAccent);
    darkTint = mix(darkTint, darkIce, smoothstep(0.78, 1.0, vAccent) * 0.45) * tex.rgb;

    vec3 lightGraphite = vec3(0.27, 0.25, 0.23);
    vec3 lightTaupe = vec3(0.42, 0.39, 0.35);
    vec3 lightCobalt = vec3(0.0, 0.32, 0.65);
    vec3 lightTint = mix(lightGraphite, lightTaupe, vAccent);
    lightTint = mix(lightTint, lightCobalt, smoothstep(0.68, 1.0, vAccent) * 0.85);

    vec3 finalColor = mix(darkTint, lightTint, uLightMode);
    gl_FragColor = vec4(finalColor, alpha);
  }
`;function Ue(t=9055){let r=t>>>0;return()=>(r=r*1664525+1013904223>>>0,r/4294967296)}function U(t,r,l,a){return t+(r-t)*(1-Math.exp(-l*a))}function Fe(t,r,l,a,d){const p=1/Math.tan(r*Math.PI/360),s=1/(a-d);t.fill(0),t[0]=p/Math.max(.01,l),t[5]=p,t[10]=(d+a)*s,t[11]=-1,t[14]=2*d*a*s}function De(t,r,l,a,d,p,s){let u=r-d,i=l-p,f=a-s;const e=Math.hypot(u,i,f)||1;u/=e,i/=e,f/=e;let m=f,E=0,h=-u;const o=Math.hypot(m,E,h)||1;m/=o,h/=o;const T=i*h-f*E,x=f*m-u*h,w=u*E-i*m;t[0]=m,t[1]=T,t[2]=u,t[3]=0,t[4]=E,t[5]=x,t[6]=i,t[7]=0,t[8]=h,t[9]=w,t[10]=f,t[11]=0,t[12]=-(m*r+E*l+h*a),t[13]=-(T*r+x*l+w*a),t[14]=-(u*r+i*l+f*a),t[15]=1}function ae(t,r){const l=t.width,a=t.height,d=4,p=4,s=l/d,u=a/p,i=t.getContext("2d");if(i){i.clearRect(0,0,l,a),i.textAlign="center",i.textBaseline="middle";for(let f=0;f<X.length;f++){const e=f%d,m=Math.floor(f/d),E=e*s+s*.5,h=m*u+u*.5,o=X[f],T=(o.length>10?22:o.length>5?30:38)*r;i.font=`600 ${T}px ${se}`,i.fillStyle="#E0F2FE",i.fillText(o,E,h)}}}function re(t,r,l){const a=t.createShader(r);return a?(t.shaderSource(a,l),t.compileShader(a),t.getShaderParameter(a,t.COMPILE_STATUS)?a:(t.deleteShader(a),null)):null}function Ne(){const{theme:t}=ye(),r=P.useRef(t==="light");r.current=t==="light";const l=P.useRef(null),[a,d]=P.useState(!1),p=P.useMemo(()=>Me(),[]);return P.useEffect(()=>{const s=l.current;if(!s)return;const u={alpha:!0,antialias:!1,depth:!1,stencil:!1,premultipliedAlpha:!1,powerPreference:"high-performance"},i=s.getContext("webgl2",u),f=i?null:s.getContext("webgl",u),e=i??f;if(!e)return;const m=i?null:e.getExtension("ANGLE_instanced_arrays");if(!i&&!m)return;const E=re(e,e.VERTEX_SHADER,be),h=re(e,e.FRAGMENT_SHADER,Pe);if(!E||!h)return;const o=e.createProgram();if(!o)return;if(e.attachShader(o,E),e.attachShader(o,h),e.linkProgram(o),!e.getProgramParameter(o,e.LINK_STATUS)){e.deleteProgram(o);return}e.useProgram(o);const T=window.innerWidth<768,x=T?620:1250,w=T?1:2,R=Ue(9055),F=new Float32Array(x*3),k=new Float32Array(x),Y=new Float32Array(x),H=new Float32Array(x),ce=T?8.8:20.5,le=T?14.5:12.2;for(let n=0;n<x;n++){const c=n*3;F[c]=(R()-.5)*ce,F[c+1]=(R()-.5)*le,F[c+2]=-6.8+R()*10.6,k[n]=R(),Y[n]=Math.floor(R()*X.length),H[n]=(T?.3:.24)+R()*.26}const fe=new Float32Array([-1,-.5,0,0,1,-.5,1,0,-1,.5,0,1,1,.5,1,1]),ue=new Uint16Array([0,1,2,2,1,3]),W=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,W),e.bufferData(e.ARRAY_BUFFER,fe,e.STATIC_DRAW);const V=e.createBuffer();e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,V),e.bufferData(e.ELEMENT_ARRAY_BUFFER,ue,e.STATIC_DRAW);const j=e.getAttribLocation(o,"aPos"),q=e.getAttribLocation(o,"aUv");e.enableVertexAttribArray(j),e.vertexAttribPointer(j,2,e.FLOAT,!1,16,0),e.enableVertexAttribArray(q),e.vertexAttribPointer(q,2,e.FLOAT,!1,16,8);const de=(n,c)=>{i?i.vertexAttribDivisor(n,c):m.vertexAttribDivisorANGLE(n,c)},D=(n,c,A)=>{const M=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,M),e.bufferData(e.ARRAY_BUFFER,c,e.STATIC_DRAW);const b=e.getAttribLocation(o,n);return e.enableVertexAttribArray(b),e.vertexAttribPointer(b,A,e.FLOAT,!1,0,0),de(b,1),M},me=D("aBasePos",F,3),he=D("aSeed",k,1),ve=D("aGlyph",Y,1),Ae=D("aSize",H,1),S=document.createElement("canvas");S.width=1024*w,S.height=512*w,ae(S,w);const N=e.createTexture();e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,N),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,1),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR);const $=()=>{e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,N),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,S),e.generateMipmap(e.TEXTURE_2D)};$();let _=!1;document.fonts?.load&&document.fonts.load(`600 ${38*w}px ${se}`,"const 0xF90").then(n=>{_||n.length===0||(ae(S,w),$())}).catch(()=>{});const pe=e.getUniformLocation(o,"uModelView"),Ee=e.getUniformLocation(o,"uProjection"),Te=e.getUniformLocation(o,"uTime"),xe=e.getUniformLocation(o,"uSizeScale"),ge=e.getUniformLocation(o,"uPointer"),we=e.getUniformLocation(o,"uMouseReact"),Re=e.getUniformLocation(o,"uOpacity"),Le=e.getUniformLocation(o,"uLightMode"),Se=e.getUniformLocation(o,"uAtlas");e.uniform1i(Se,0),e.enable(e.BLEND),e.clearColor(0,0,0,0);const K=new Float32Array(16),J=new Float32Array(16);let L=window.innerWidth,B=window.innerHeight;const G=()=>{L=window.innerWidth,B=window.innerHeight;const n=L<768,c=p?1:n?1.35:1.5,A=Math.min(window.devicePixelRatio||1,c);s.width=Math.max(1,Math.round(L*A)),s.height=Math.max(1,Math.round(B*A)),e.viewport(0,0,s.width,s.height),Fe(K,48,L/Math.max(1,B),.1,45),e.uniformMatrix4fv(Ee,!1,K)};G();const v={x:0,y:0,smoothX:0,smoothY:0},g={x:0,y:0,z:T?7.6:7.2};let Z=0,y=performance.now(),z=0,O=0;const Q=n=>{v.x=n.clientX/Math.max(1,L)*2-1,v.y=-(n.clientY/Math.max(1,B))*2+1},I=n=>{const c=Math.min((n-y)/1e3,.05);y=n;const A=L<768,M=r.current;Z+=c*(A?.36:.48),v.smoothX=U(v.smoothX,v.x,4.5,c),v.smoothY=U(v.smoothY,v.y,4.5,c);const b=v.smoothX*(A?.15:.5),_e=v.smoothY*(A?.1:.28),ne=A?7.6:7.2;g.x=U(g.x,b,3.5,c),g.y=U(g.y,_e,3.5,c),g.z=p?ne:U(g.z,ne,4.5,c),De(J,g.x,g.y,g.z,0,0,-2),M?e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA):e.blendFunc(e.SRC_ALPHA,e.ONE),e.clear(e.COLOR_BUFFER_BIT),e.uniformMatrix4fv(pe,!1,J),e.uniform1f(Te,Z),e.uniform1f(xe,A?.86:1),e.uniform1f(Re,A?.62:.56),e.uniform1f(we,A?.25:1),e.uniform2f(ge,v.smoothX,v.smoothY),e.uniform1f(Le,M?1:0),i?i.drawElementsInstanced(e.TRIANGLES,6,e.UNSIGNED_SHORT,0,x):m.drawElementsInstancedANGLE(e.TRIANGLES,6,e.UNSIGNED_SHORT,0,x)},C=()=>{_||document.hidden||(p?O=window.setTimeout(()=>{_||document.hidden||(I(performance.now()),C())},150):z=window.requestAnimationFrame(n=>{_||document.hidden||(I(n),C())}))},ee=()=>{document.hidden?(window.cancelAnimationFrame(z),window.clearTimeout(O)):(y=performance.now(),I(y),C())},te=n=>{n.preventDefault(),d(!0)},oe=()=>d(!1);return window.addEventListener("resize",G,{passive:!0}),window.addEventListener("pointermove",Q,{passive:!0}),document.addEventListener("visibilitychange",ee),s.addEventListener("webglcontextlost",te),s.addEventListener("webglcontextrestored",oe),I(y),C(),()=>{_=!0,window.cancelAnimationFrame(z),window.clearTimeout(O),window.removeEventListener("resize",G),window.removeEventListener("pointermove",Q),document.removeEventListener("visibilitychange",ee),s.removeEventListener("webglcontextlost",te),s.removeEventListener("webglcontextrestored",oe),e.deleteBuffer(W),e.deleteBuffer(V),e.deleteBuffer(me),e.deleteBuffer(he),e.deleteBuffer(ve),e.deleteBuffer(Ae),e.deleteTexture(N),e.deleteShader(E),e.deleteShader(h),e.deleteProgram(o)}},[p]),a?null:ie.jsx("div",{"data-testid":"ambient-code-particles",className:"pointer-events-none fixed inset-0 z-[1]",children:ie.jsx("canvas",{ref:l,className:"block h-full w-full"})})}export{Ne as default};
