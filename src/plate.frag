varying vec2 vUv;
uniform vec2 size;
uniform float dark, selected, index, light, fade, coverMix;

// Distance in screen-scale units keeps the polished edge fine at any angle.
void main() {
  vec2 uv = vUv;
  vec2 p = (uv-.5)*size;
  float radius = min(size.x,size.y)*mix(.036,.105,coverMix);
  vec2 q = abs(p)-size*.5+radius;
  float d = radius-length(max(q,vec2(0.)))-min(max(q.x,q.y),0.);
  float aa = max(.5,fwidth(d)*.6);
  float mask = smoothstep(-aa,aa,d);
  if(mask<.01) discard;

  vec2 n = normalize((max(q,vec2(.0001)))*sign(p));
  float l = n.x*.4+n.y*.8;
  float a = index*.36+light;
  float band = uv.x*.66+uv.y+sin(a)*.17;
  float sky = .5+.5*cos(band*5.+a*.5);
  float reflection = smoothstep(.64,.98,cos(14.*band+a*.6));
  float line = smoothstep(.82,1.,cos(21.*band-a));
  float bevel = 1.-smoothstep(0.,4.8+aa,d);
  float edge = .5+.5*sin(d*2.9+l*3.+band*8.+index*.13);
  float farRim = 1.-smoothstep(0.,aa*1.6,d);

  vec3 white = vec3(.99,.995,1.);
  vec3 smoke = mix(vec3(.23,.27,.35),white,.28+sky*.62);
  vec3 face = mix(smoke, vec3(.08,.085,.105)+sky*.19,dark);
  face += reflection*mix(.21,.045,dark)+line*.023+uv.y*.06;
  vec3 rim = mix(vec3(.018,.035,.065),white,edge);
  rim = mix(rim,mix(vec3(.05,.065,.095),vec3(.91,.95,1.),dark),farRim*.78);
  float alpha = mix(.2+.20*sky+.23*reflection,.82,dark);
  vec3 color = mix(face,rim,bevel);
  vec3 orange = mix(vec3(1.,.16,.0),vec3(1.,.48,.04),reflection*.26+sky*.56);
  orange = mix(orange,vec3(.89,.2,.005)+sky*vec3(.22,.14,.02),dark);
  orange += dark*vec3(.5,.4,.16)*exp(-abs(uv.y-.42)*100.);
  orange = mix(orange,vec3(1.,.3+edge*.43,.05+edge*.32),bevel);
  color = mix(color,orange,selected);
  alpha = mix(alpha,mix(.8,.69,dark),selected);
  // The thicker cover panes catch two narrow studio lights on the bevel.
  float thickness = max(2.,size.x*.068);
  float shoulder = 1.-smoothstep(thickness-1.,thickness+1.,d);
  float etched = exp(-abs(d-thickness)*1.3);
  float streak = pow(.5+.5*sin(uv.y*12.+n.x*2.+a),5.);
  vec3 reflectionColor = mix(vec3(.82,.88,1.),vec3(1.,.52,.04),selected);
  color = mix(color,reflectionColor*(.16+.48*streak+.25*edge),shoulder*.48*coverMix);
  color += coverMix*(etched*.6+farRim*.95+streak*shoulder*.68)*reflectionColor;
  color += coverMix*selected*vec3(.31,.11,.0);
  alpha = mix(alpha, .96, coverMix*max(shoulder,selected*.56));
  gl_FragColor = vec4(color, mix(alpha,1.,smoothstep(0.,.8,bevel))*mask*fade);
}
