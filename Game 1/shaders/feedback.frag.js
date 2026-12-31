// Feedback fragment shader. Source values come from src/theme/shader-consts.js.
import { SHADER_CONSTS as C } from '../src/theme/shader-consts.js';

const g = (value) => {
  const text = String(value);
  return /[.eE]/.test(text) ? text : `${text}.0`;
};
const vec3 = (values) => `vec3(${values.map(g).join(',')})`;

export const VERTEX_SOURCE = 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}';

export const FRAGMENT_SOURCE = `precision mediump float;uniform vec2 r,m;uniform float z,s,h;uniform sampler2D P,S;
void main(){vec2 p=(gl_FragCoord.xy-${g(C.coordHalf)}*r)/min(r.x,r.y);p-=m*${g(C.tunnelParallax)};
float d=length(p)+${g(C.epsilon)},a=atan(p.y,p.x)/${g(C.tau)},k=${g(C.radialScale)}/d+z;
a+=s+k*(${g(C.twistBase)}+h*${g(C.twistHeat)})+sin(k*${g(C.waveFreq)})*${g(C.waveAmp)};
a=abs(fract(a*${g(C.foldCount)})-${g(C.foldOffset)})/${g(C.foldDiv)};
float hk=${g(C.radialScale)}/(d*cos((a-${g(C.wedgeOffset)})*${g(C.wedgeTau)}))+z,v=hk*${g(C.cellV)},w=a*${g(C.cellW)};
vec2 cell=fract(vec2(w,v))-${g(C.cellCenter)};
float plasma=sin(w*${g(C.plasmaW)}+sin(v*${g(C.plasmaInnerVFreq)}+z*${g(C.plasmaInnerZFreq)})*${g(C.plasmaInnerGain)})+sin(v*${g(C.plasmaVFreq)}-w+sin(w*${g(C.plasmaInnerWFreq)}-z*${g(C.plasmaInnerZFreq2)})*(${g(C.plasmaHeatBase)}+h*${g(C.plasmaHeatGain)}));
float grid=smoothstep(${g(C.gridEdge0)},${g(C.gridEdge1)},max(abs(cell.x),abs(cell.y)));
float ring=pow(${g(C.ringMid)}+${g(C.ringAmp)}*sin(hk*${g(C.ringTau)}-z*${g(C.ringFreq)}),${g(C.ringPower)});
float orb=smoothstep(${g(C.orbEdge0)},${g(C.orbEdge1)},abs(length(cell)-${g(C.orbRadius)}-${g(C.orbWobble)}*sin(v+z*${g(C.orbZFreq)})));
float zone=step(${g(0)},sin(floor(v)*${g(C.zoneFreq)}));
vec3 pal=${g(C.paletteBase)}+${g(C.paletteAmp)}*cos(${g(C.paletteTau)}*(${vec3(C.palettePhases)}+plasma*${g(C.palettePlasmaGain)}+hk*${g(C.paletteHkGain)}+h*${g(C.paletteHeatGain)}));
vec3 c=pal*mix(smoothstep(${g(C.intensityEdge0)},${g(C.intensityEdge1)},abs(sin(plasma*${g(C.intensityPlasmaFreq)}))),orb+${g(C.intensityOrbAdd)},zone);
c+=grid*(1.-pal)+ring*${vec3(C.ringTint)};
c=floor(clamp(c,0.,1.)*${g(C.posterizeScale)})/${g(C.posterizeScale)};
vec2 uv=gl_FragCoord.xy/r,asp=vec2(r.x/r.y,${g(C.feedbackAspectY)}),o=${g(C.uvCenter)}+m*${g(C.feedbackParallax)},q=(uv-o)*asp;
float t=${g(C.rotationBase)}+h*${g(C.rotationHeat)}+sin(z*${g(C.rotationZFreq)})*${g(C.rotationZAmp)};
q=mat2(cos(t),sin(t),-sin(t),cos(t))*q*(${g(C.scaleBase)}-h*${g(C.scaleHeat)});
q+=${g(C.rippleAmp)}*(1.+h*${g(C.rippleHeatGain)})*vec2(sin(q.y*${g(C.rippleFreq)}+z*${g(C.rippleDriftY)}),cos(q.x*${g(C.rippleFreq)}-z*${g(C.rippleDriftX)}));
vec3 old=texture2D(P,q/asp+o).rgb;
old=mix(old,old.brg,${g(C.channelBase)}+h*${g(C.channelHeat)});
vec3 col=mix(old,abs(c*smoothstep(0.,${g(C.fadeRadius)},d)-old),${g(C.diffBase)}+h*${g(C.diffHeat)});
col=clamp((col-${g(C.contrastPivot)})*${g(C.contrastGain)}+${g(C.contrastPivot)},0.,1.);
vec4 sp=texture2D(S,uv);
gl_FragColor=vec4(mix(col,sp.rgb,sp.a),1.);}`;
