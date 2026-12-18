varying vec3 n, local, point;
uniform float amber, night, metal;
uniform vec2 pointer;

// Narrow studio reflections and a fine highlight around every cut edge.
void main() {
  vec3 N = normalize(n);
  vec3 R = reflect(vec3(0., 0., -1.), N);
  vec3 P = abs(local);
  float edge = max(max(min(P.x, P.y), min(P.y, P.z)), min(P.z, P.x));
  float rim = smoothstep(.46,.49, edge);
  float x = point.x*.021 + point.y*.014 + pointer.x;
  float a = R.x*2.1 + R.y*3.2 + R.z*1.4 + x*.35 + pointer.y;
  float soft = .5+.5*sin(a*3.);
  float band = pow(.5+.5*sin(a*6. + x*.8), 5.);
  float shine = smoothstep(.83,.99,cos(a*13.+x));
  float top = smoothstep(.84,.98,abs(N.y + N.z*.32));
  float facet = .5 + .33 * N.x + .12 * N.z;
  vec3 silver = mix(vec3(.075,.10,.13), vec3(.93,.96,1.), .16+soft*.76);
  silver += .44*band + .36*shine;
  vec3 clear = mix(vec3(.67,.72,.79), vec3(1.), soft*.8 + band*.16);
  vec3 smoke = vec3(.075,.081,.094) + facet*.11 + .15*band;
  vec3 glass = mix(mix(clear,silver,.38*(1.-top)), smoke, night);
  vec3 honey = mix(vec3(.76,.105,.0),vec3(1.,.47,.025),.14+.66*soft+.18*band);
  honey += .13*band;
  vec3 face = mix(glass,honey,amber);
  vec3 border = mix(silver, vec3(1.,.28+.52*soft,.02+.26*band), amber);
  border = mix(border, vec3(1.), shine*.8);
  face = mix(face, border, rim);
  face = mix(face, silver, metal);
  float alpha = mix(.53 + .25*top, .59, night);
  alpha = mix(alpha, mix(.9,.42,night), amber);
  gl_FragColor = vec4(face, mix(alpha, 1., max(metal,rim)));
}
