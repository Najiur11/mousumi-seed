const NOISE = `
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*noise(p); p=p*2.03+17.; a*=.5; } return s; }
`;

/** Sky, field, moving mist and the rising light. */
export const backShader = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform vec2 uRes, uImg, uSun, uVanish, uMouse;
uniform float uTime, uDawn, uPush;
out vec4 o;
${NOISE}
// A small flock crossing the sky: two curved wings for each bird.
float birds(vec2 p, float ratio){
  float ink = 0.;
  float fly = fract(uTime/75.+.12);
  for(int i=0;i<9;i++){
    float k = float(i), r = hash(vec2(k, 3.7));
    float side = mod(k,2.)*2.-1., row = ceil(k*.5);
    vec2 at = vec2(-.15+fly*1.3 - row*.022 - r*.006, .50 - fly*.07 + side*row*.013 + r*.008 + sin(uTime*.5+k)*.003);
    vec2 q = (p-at)*vec2(ratio,1.)/(.0085+.003*r);
    if(abs(q.x)>1.3 || abs(q.y)>1.3) continue;
    float flap = sin(uTime*(5.+r*1.6)+k*1.9);
    float x = abs(q.x);
    float wing = -flap*.55*x + x*x*(.25+.3*flap);
    ink = max(ink, smoothstep(.17,.04, abs(q.y-wing)-.05*(1.-x))*smoothstep(1.05,.85,x));
  }
  return ink;
}
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float s = max(uRes.x/uImg.x, uRes.y/uImg.y) * 1.04;
  vec2 size = uImg*s;
  vec2 uv = (px - (uRes-size)*vec2(.55,.8))/size;
  uv += uMouse*vec2(.004,.002);

  // The ground comes closer faster than the sky.
  float ground = smoothstep(-.002, .02, uv.y-uVanish.y);
  float zoom = 1. + uPush*mix(.07, .55, ground);
  vec2 q = uVanish + (uv-uVanish)/zoom;
  vec3 c = texture(uTex, q).rgb;

  vec2 aspect = vec2(uImg.x/uImg.y, 1.);
  float d = length((q-uSun)*aspect);
  float l = dot(c, vec3(.3,.59,.11));

  vec3 night = mix(c, vec3(l), .45)*vec3(.26,.40,.66);
  night *= 1. - .7*exp(-d*d*14.);
  night += vec3(.16,.10,.10)*exp(-abs(q.y-uVanish.y)*9.)*(1.-ground);
  vec3 day = c*vec3(1.06,1.,.92);
  day += vec3(1.,.56,.2)*(.30*exp(-d*5.5) + .42*exp(-d*24.));
  day += vec3(.30,.15,.03)*exp(-abs(q.y-uVanish.y)*7.)*(1.-ground*.75);
  day = mix(day, .72+.28*(1.-exp(-(day-.72)/.28)), step(.72, day)); // keep detail near the sun
  c = mix(night, day, uDawn);

  // Mist lying on the field.
  float t = uTime*.018;
  float band = exp(-pow((q.y-uVanish.y-.022)/.05, 2.));
  float mist = 0.;
  if(band > .004){ // the noise is costly, so only where there is mist
    float n = fbm(vec2(q.x*5.*aspect.x + t*2., q.y*20. - t) + fbm(q*vec2(7.,14.)-t)*1.4);
    mist = clamp(band*smoothstep(.25,.8,n)*1.15, 0., .85);
  }
  vec3 mistColor = mix(vec3(.22,.31,.44), mix(vec3(.62,.66,.70), vec3(1.,.80,.56), exp(-d*3.2)), uDawn);
  c = mix(c, mistColor, mist);

  vec2 at = px/uRes;
  if(at.y > .36 && at.y < .60) c = mix(c, mix(vec3(.05,.08,.14), vec3(.16,.15,.17), uDawn), .85*birds(at, uRes.x/uRes.y));

  c += (hash(gl_FragCoord.xy+fract(uTime))-.5)*.018;
  o = vec4(c, 1.);
}`;
