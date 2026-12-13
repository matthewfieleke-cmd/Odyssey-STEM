/**
 * Shared software-renderer detector (SwiftShader / llvmpipe / softpipe / Basic Render).
 *
 * JavaScript 2D Canvas calls only record Skia PaintOpBuffers (~2-4ms JS time) while actual
 * rasterization runs asynchronously on the browser's Viz/compositor thread. On CPU-only
 * environments (Chromebooks without GPU acceleration, VDI, headless SwiftShader), scheduling
 * full-screen 2D canvas draws back-to-back via `requestAnimationFrame` saturates the CPU
 * rasterizer thread. Pacing with a short `setTimeout` gap on software renderers keeps the UI
 * and input thread responsive while hardware GPUs run at locked 60fps.
 */

let cachedIsSoftware: boolean | null = null;

export function isSoftwareRenderer(): boolean {
  if (cachedIsSoftware !== null) return cachedIsSoftware;
  if (typeof document === 'undefined') {
    cachedIsSoftware = false;
    return false;
  }
  try {
    const probe = document.createElement('canvas');
    const gl =
      probe.getContext('webgl2') ||
      probe.getContext('webgl') ||
      (probe.getContext('experimental-webgl') as WebGLRenderingContext | null);
    if (!gl) {
      cachedIsSoftware = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererStr = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedIsSoftware =
      /SwiftShader|Subzero|llvmpipe|lavapipe|softpipe|Software|Basic Render/i.test(
        rendererStr
      );
    return cachedIsSoftware;
  } catch {
    cachedIsSoftware = false;
    return false;
  }
}
