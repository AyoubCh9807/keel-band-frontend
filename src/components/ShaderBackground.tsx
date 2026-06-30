// Keel animated background.
// Copyright (c) 2026 Alec Webb.

import { useEffect, useRef } from "react";

const VERTEX_SHADER = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

uniform vec2  iResolution;
uniform float iTime;
uniform float iScroll;
uniform float iInvert;

#define rot(a) mat2(cos(a + vec4(0,33,11,0)))
#define C(U,w) smoothstep( w, -w, sin(length(fract(U)*2.-1.) * 3.) *.5  -.118 )
#define O gl_FragColor

void main() {
  vec2 u = gl_FragCoord.xy;
  vec2  R = iResolution.xy, P,
        U = ( u+u - R ) / min(R.x, R.y) * .5;
  float d = length(U),
        t = iTime,
        blur = .4 + sin(t * .52) * .2,
        luma = .5,
        abber = .01;
  U *= rot( sin(t * .14) * .3 )
     * (sin(t * .15) + 2.) * .3;
  U *= log(length(U)*.428) * 1.1;

  for (float i = 0.; i < 3.; i++) {
    P = U + vec2(sin(t*.12), cos(t*.13));
    P.y -= iScroll;

    O.rgb += vec3(
      C( P - U * abber, blur),
      C( P, blur),
      C( P + U * abber, blur)
    ) * luma;
    O = min(O,1.);
    U *= ( 1.1 + C(P,.04) * 1.2 )
      *   rot( sin(t*.05) * 1.33 );
    luma *= .6;
    blur *= .63;
  }

  vec3 C = 1.+mix(  sin(t * vec3(1.13,1.23,1.33) * .3),
                  - sin(t * vec3(1.43,1.53,1.63) * .3), d-.5) *.4*vec3(1,1,-1);
  O = vec4(pow(O.rgb, C), 1) * smoothstep(2.1, .7, d / .5);
  O = O * O;
  O.rgb = pow(O.rgb, vec3(1.0 - iInvert));
}
`;

const PARALLAX_SCROLLING_RATE = 0.0003;

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn("Keel background shader compile failed:", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function ShaderBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", { antialias: true, alpha: false });
    if (!gl) {
      console.warn("Keel background: WebGL not available");
      return;
    }

    const vs = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn("Keel background program link failed:", gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uResolution = gl.getUniformLocation(program, "iResolution");
    const uTime = gl.getUniformLocation(program, "iTime");
    const uScroll = gl.getUniformLocation(program, "iScroll");
    const uInvert = gl.getUniformLocation(program, "iInvert");

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.floor(window.innerWidth * dpr);
      const h = Math.floor(window.innerHeight * dpr);
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    };
    resize();
    window.addEventListener("resize", resize);

    // The original advances time slowly, by delta / 10000 per frame.
    let time = Math.random() * 100;
    let lastFrameTime = performance.now();
    let frame = 0;

    const render = () => {
      const now = performance.now();
      time += (now - lastFrameTime) / 10000;
      lastFrameTime = now;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const scroll = window.scrollY * dpr * -PARALLAX_SCROLLING_RATE;

      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform1f(uTime, time);
      gl.uniform1f(uScroll, scroll);
      gl.uniform1f(uInvert, 0.0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buffer);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full -z-10 pointer-events-none"
    />
  );
}
