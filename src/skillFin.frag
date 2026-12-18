varying vec2 vUv;
uniform vec2 size, light;
uniform float selected, index, fade;

void main() {
  vec2 p = abs(vUv-.5)*size;
  vec2 q = p-size*.5+2.;
  float d = 2.-length(max(q,vec2(0.)))-min(max(q.x,q.y),0.);
  float mask = smoothstep(-.5,.5,d);
  float a = vUv.y + .08*vUv.x + .22*sin(index*.13+light.x) + .13*light.y;
  float sky = .5+.5*cos(a*6.);
  float band = pow(.5+.5*sin(a*11.),6.);
  float line = smoothstep(.6,1.,cos(a*18.+vUv.x));
  float rim = 1.-smoothstep(.1,1.55,d);
  vec3 face = mix(vec3(.46,.55,.67),vec3(.97,.98,1.),sky*.88+band*.16);
  vec3 shine = mix(vec3(.25,.32,.41),vec3(1.),.48+.5*sin(d*4.+vUv.x*2.+a*6.));
  vec3 color = mix(face+line*.13,shine,rim);
  color = mix(color,vec3(1.,.24+.32*sky,.006)+rim*.28,selected);
  float alpha = mix(.29+.20*band+.15*line,.95,max(selected,rim));
  gl_FragColor = vec4(color,alpha*mask*fade);
}
