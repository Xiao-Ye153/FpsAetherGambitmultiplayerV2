import * as THREE from 'three'
// @ts-ignore
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer'
// @ts-ignore
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass'
// @ts-ignore
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass'
// @ts-ignore
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass'
// @ts-ignore
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment'
export const PRESETS: any[] = [
  { n: 'Rendah', shadow: false, bloom: false, env: false, vig: false, pr: .75, sm: 512, msaa: 0 },
  { n: 'Sedang', shadow: true, bloom: false, env: false, vig: true, pr: 1, sm: 1024, msaa: 2 },
  { n: 'Tinggi', shadow: true, bloom: true, env: true, vig: true, pr: 1.25, sm: 2048, msaa: 4 },
  { n: 'Ultra', shadow: true, bloom: true, env: true, vig: true, pr: 1.5, sm: 4096, msaa: 4 }]
// kepadatan piksel: mengikuti pilihan Resolusi, dibatasi ±4K (8,3 juta piksel) supaya GPU tidak tumbang
export const pixelRatio = (c: any, w: number, h: number) => Math.max(.4, Math.min(Math.min(window.devicePixelRatio || 1, 2) * (c?.pr || 1), 3, Math.sqrt(8.3e6 / (w * h))))
export const loadCfg = () => { try { return JSON.parse(localStorage.getItem('ga_gfx2') || 'null') || { ...PRESETS[1] } } catch { return { ...PRESETS[1] } } }
const VIG = { uniforms: { tDiffuse: { value: null }, vg: { value: .45 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform sampler2D tDiffuse;uniform float vg;varying vec2 v;vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}void main(){vec3 c=aces(texture2D(tDiffuse,v).rgb*.8);c*=1.-smoothstep(.3,.85,distance(v,vec2(.5)))*vg;gl_FragColor=vec4(c,1.);}' }
// Rig: bloom + vinyet lewat EffectComposer (render target multisample = anti-aliasing tetap jalan), refleksi lewat environment map prosedural
export class Rig {
  c: any = PRESETS[2]; comp: any = null; rp: any; bl: any; vg: any; env: any = null
  constructor(public R: THREE.WebGLRenderer) {
    try { const Target: any = R.capabilities.isWebGL2 && (THREE as any).WebGLMultisampleRenderTarget ? (THREE as any).WebGLMultisampleRenderTarget : THREE.WebGLRenderTarget
      const rt = new Target(2, 2, { type: THREE.HalfFloatType }); this.comp = new EffectComposer(R, rt)
      this.rp = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera()); this.bl = new UnrealBloomPass(new THREE.Vector2(256, 256), .45, .5, 1.0); this.vg = new ShaderPass(VIG)
      this.comp.addPass(this.rp); this.comp.addPass(this.bl); this.comp.addPass(this.vg) } catch { this.comp = null }
    try { this.env = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture } catch { this.env = null }
  }
  apply(c: any) {
    this.c = c; if (!this.comp) return
    this.bl.enabled = !!c.bloom; this.bl.strength = c.n === 'Ultra' ? .7 : .45; this.vg.uniforms.vg.value = c.vig ? .45 : 0
    const samples = c.msaa ?? (c.bloom ? 4 : c.vig ? 2 : 0)
    for (const t of [this.comp.renderTarget1, this.comp.renderTarget2]) if (t.samples !== undefined && t.samples !== samples) { t.samples = samples; t.dispose() }
  }
  tune(root: any) { root.traverse((o: any) => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m: any) => { if ('envMapIntensity' in m) m.envMapIntensity = .35 }) }) }
  resize(w: number, h: number) { if (this.comp) { this.comp.setPixelRatio(this.R.getPixelRatio()); this.comp.setSize(w, h); const r = this.R.getPixelRatio() / 2; this.bl.setSize(w * r, h * r) } }
  render(sc: any, cam: any) {
    sc.environment = this.c.env ? this.env : null
    if (this.comp && (this.c.bloom || this.c.vig)) { this.rp.scene = sc; this.rp.camera = cam; this.comp.render() } else this.R.render(sc, cam)
  }
}
