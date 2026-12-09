'use client';

/**
 * Capability detection for the AR / VR experiences.
 * Every probe degrades gracefully — a missing feature is information for the
 * gate screen, never an error. Nothing here touches a permission until the
 * visitor explicitly presses ENTER.
 */

let webglCache = null;

export function hasWebGL() {
  if (webglCache !== null) return webglCache;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      webglCache = false;
    } else {
      const lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      webglCache = true;
    }
  } catch {
    webglCache = false;
  }
  return webglCache;
}

export function getCameraAPI() {
  if (typeof navigator === 'undefined') return null;
  const md = navigator.mediaDevices;
  return md && typeof md.getUserMedia === 'function'
    ? md.getUserMedia.bind(md)
    : null;
}

export async function isSessionSupported(mode) {
  try {
    if (typeof navigator === 'undefined' || !navigator.xr || typeof navigator.xr.isSessionSupported !== 'function') {
      return false;
    }
    return await navigator.xr.isSessionSupported(mode);
  } catch {
    return false;
  }
}

export function deviceInfo() {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (typeof navigator !== 'undefined' && navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/.test(ua);
  return { isIOS, isAndroid, isMobile: isIOS || isAndroid || /Mobile/.test(ua) };
}

export async function capabilityReport() {
  const [webxrAR, webxrVR] = await Promise.all([
    isSessionSupported('immersive-ar'),
    isSessionSupported('immersive-vr'),
  ]);
  return {
    webxrAR,
    webxrVR,
    camera: !!getCameraAPI(),
    webgl: hasWebGL(),
    secure: typeof window !== 'undefined' ? window.isSecureContext : false,
    ...deviceInfo(),
  };
}
