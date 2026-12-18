uniform vec2 size;
uniform vec2 pointer;
uniform float phase;
uniform float progress;
uniform vec4 targets[5];
uniform float selection[STRANDS];
uniform float hover;
uniform float count;
uniform float mobile;
uniform float shadow;
varying vec3 coord;
varying vec4 material;
varying vec2 dimensions;

float ease(float a, float b, float x) {
  return smoothstep(a, b, x);
}

// All distances are CSS pixels. The origin is at the top left of the stage.
void main() {
  float u = position.x, v = position.y, id = position.z;
  float h = size.y*.7, w = size.x;
  float strand = id * (count - 1.);
  float f = id - .5;
  float x = u * 1.14 - .07;
  float m = ease(.615 + .055 * id, .93 + .07 * id, progress);
  float fan = 4.0 * m * (1.0 - m);
  float twist = f * 2.15;
  float wave = sin(phase + x * 6.2);
  float drift = .012 * wave + pointer.y * .047 * exp(-10. * pow(abs(x - pointer.x), 2.));
  float t = x + .013 * cos(phase * .8 + twist) + .03 * f;
  float center = .609 + .132 * ease(.04,.23,t)
    - .324 * ease(.245,.484,t) + .028 * ease(.48,.56,t)
    - .188 * ease(.574,.807,t) + .05 * ease(.768,1.025,t);
  // Twist each cross section independently, so its outer filaments cross.
  float spread = .151 + .076 * ease(.26,.68,x);
  float bend = sin(9.9 * x - .43 + twist * .44 + .12 * wave);
  float lineY = center + drift + spread * f * (.57 + .76 * bend)
    + .032 * sin(twist * 2. + x * 18. + wave * .4)
    + .052 * f * sin(twist * 2. + x * 6.);
  float phoneY = .56 - .302 * ease(.08,.89,t) + .032 * sin(8. * t)
    + drift + f * (.095 + .075 * bend);
  lineY = mix(lineY, phoneY, mobile);
  // Compress high crests gently to keep the navigation clear.
  if (lineY < .18) lineY = .11 + .07 * exp((lineY - .18)/.07);
  float blue = 1. - step(.1, abs(strand - floor(count * .5)));
  float width = mix(.92, 3.15, blue) * mix(1., .7, mobile);
  vec2 wire = vec2(w*x, h*(lineY*.68+.043) + (v-.5) * width);
  // Unravel into five bundles that trace the projected glass diamonds.
  float bundle = min(4.,floor(id*5.));
  vec4 layer = targets[int(bundle)];
  float travel = ease(.01+.07*id,.31+.065*id,progress);
  float across = 2.*u-1.;
  vec2 edge = layer.xy + layer.zw*vec2(across,(1.-abs(across))*(fract(id*5.)*2.-1.));
  edge.y += v-.5;
  wire = mix(wire,edge,travel);
  wire.y += sin(3.14159*travel)*sin(6.28*u+bundle)*h*.083;

  float selected = 1. - ease(.040, .063, selection[int(strand + .5)]);
  float raised = 1. - ease(0., .064, abs(hover - id));
  float varied = sin(strand * 21.39 + 2.);
  float silhouette = .03 + .175 * id + .10 * ease(.10, .355, id)
    - .137 * ease(.37,.56,id) + .125 * ease(.56,.803,id)
    + .034 * sin(24.*id) * id + .075 * ease(.92,1.,id);
  float height = h * (.87 * silhouette + .009 * varied + .024 * selected + .017 * raised);
  float depth = min(h * .056, w * .03);
  float slabWidth = min(depth * .97, w * 1.85 / count);
  float left = mix(.03,.048,mobile) * w;
  float base = h * .693;
  float column = left + (w - left * 2. - slabWidth) * id;
  vec2 plate = vec2(column + slabWidth*v, base - height*u - depth*v);
  vec2 point = mix(wire, plate, m);
  // Peel the filaments apart on an arch before they straighten.
  point.x += fan * w * .055 * sin(6.28 * u + id * 4.0);
  point.y += fan * h * (.12 * sin(id * 7. + u * 4.) - .05);
  if (shadow > .5) {
    // Only one wide, feathered strip is needed under the whole ribbon.
    float softness = strand < .5 ? (v-.5)*.29 : 0.;
    vec2 underWave = vec2(w*x,h*(mix(center+drift,phoneY,mobile)*.68 + .084 + softness));
    vec2 underGlass = vec2(column + slabWidth*v + (height*.35 + depth)*u,
                           base - depth*v + (height*.25 + depth*.55)*u);
    point = mix(underWave,underGlass,m);
  }
  gl_Position = vec4(point / size * vec2(2.,-2.) + vec2(-1.,1.),0.,1.);
  coord = position;
  material = vec4(m, blue, selected, varied);
  dimensions = vec2(slabWidth, height);
}
