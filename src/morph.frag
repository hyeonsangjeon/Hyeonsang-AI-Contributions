uniform float shadow;
uniform float count;
uniform float phase;
uniform float progress;
uniform vec2 pointer;
varying vec3 coord;
varying vec4 material;
varying vec2 dimensions;

void main() {
  float u = coord.x, v = coord.y, id = coord.z;
  float m = material.x, blue = material.y, selected = material.z, varied = material.w;
  float stripe = sin(32.*u + id * 8.5 + .42 * sin(phase));
  vec3 ink = mix(vec3(.19,.195,.23), vec3(.79,.80,.84), .5+.47 * stripe);
  ink = mix(ink,vec3(.0,.048,.89),blue);
  float opacity = mix(.58 + .09 * varied, 1., blue);
  if (shadow > .5) {
    float soft = (id == 0.) ? exp(-pow(abs(v - .5) * 5., 2.)) * .15 : 0.;
    float foot = pow(1.-u, 1.75) * (.31 + varied * .05) * (.58 + .42 * sin(v*3.14));
    float a = soft * (1. - smoothstep(.0,.21,m)) + foot * smoothstep(.80,1.,m);
    vec3 tint = mix(vec3(.21,.19,.19),vec3(.96,.23,.025),selected*smoothstep(.8,1.,m));
    gl_FragColor = vec4(tint, a*(1.-smoothstep(.0,.22,progress)+smoothstep(.78,1.,progress)));
    return;
  }

  // Studio reflections on a shallow glass plate. Each edge is measured in
  // screen pixels so it stays fine at every height, even on the phone.
  vec2 d = vec2(v,u) * dimensions;
  vec2 farEdge = dimensions - d;
  float glint = .5 + .5 * sin(10.*v + 3.*u + varied + pointer.x*.65);
  float light = .63 + .26*u + .13*glint + .12*varied;
  vec3 glass = vec3(light-.03,light,light+.025);
  vec3 amber = mix(vec3(.80,.13,.005),vec3(1.,.56,.15), .23+glint*.34+u*.28);
  glass = mix(glass,amber,selected);
  float coverage = mix(.34+.22*glint,.85,selected);
  float edge = min(min(d.x,farEdge.x),min(d.y,farEdge.y));
  float bevel = min(dimensions.x*.18, 4.5);
  float rim = 1.-smoothstep(.1,1.25,edge);
  float shine = 1.-smoothstep(.1,1.,abs(edge-bevel*.32));
  float reflection = smoothstep(.08,.96,sin(11.*u+2.*v+varied*2.));
  float dark = 1.-smoothstep(0.,6.,d.y);
  float side = 1.-smoothstep(bevel-.8,bevel+.2,min(d.x,farEdge.y));
  vec3 rimColor = mix(vec3(.31,.38,.42),vec3(.94,.15,.0),selected);
  vec3 edgeColor = mix(rimColor,vec3(.99,.95,.86), .19+.51*reflection);
  glass = mix(glass,edgeColor,side*.84);
  glass = mix(glass,rimColor, max(.65*rim,dark));
  glass = mix(glass,vec3(1.),shine*(.96-selected*.53));
  glass += (.18+.12*varied)*exp(-.18*abs(d.y-6.));
  coverage = max(coverage, max(max(rim*.85,shine),side*.91));
  float visibility = 1.-smoothstep(.28,.385,progress)+smoothstep(.62,.78,progress);
  ink = mix(ink,vec3(1.,.32,.0),blue*smoothstep(.1,.26,progress));
  gl_FragColor = vec4(mix(ink,glass,smoothstep(.48,.995,m)), mix(opacity,coverage,m)*visibility);
}
