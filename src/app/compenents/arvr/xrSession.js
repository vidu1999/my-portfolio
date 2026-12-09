'use client';

/**
 * Manual WebXR session management on top of three's renderer.xr —
 * no third-party XR wrapper, no version gamble. React Three Fiber 8.18
 * already drives frames through gl.xr's animation loop while a session is
 * presenting (verified in the installed source), so scenes stay declarative
 * and this module only owns session lifecycle, hit-testing and select events.
 */

/**
 * Start an AR session (hit-test + dom-overlay) or a VR session.
 * Never throws — every failure mode comes back as { ok: false, reason } so
 * the orchestrator can fall back to the next tier.
 *
 * reasons: 'permission' (user/device denied), 'unsupported', 'hit-test',
 *          'render' (WebGL/XR layer failed), 'insecure'.
 */
export async function startXR({ gl, mode, overlayRoot, onSelect, onEnd }) {
  if (typeof navigator === 'undefined' || !navigator.xr || !navigator.xr.requestSession) {
    return { ok: false, reason: 'unsupported' };
  }
  if (typeof window !== 'undefined' && !window.isSecureContext) {
    return { ok: false, reason: 'insecure' };
  }

  const options =
    mode === 'immersive-ar'
      ? {
          requiredFeatures: ['hit-test'],
          optionalFeatures: ['dom-overlay', 'light-estimation'],
          ...(overlayRoot ? { domOverlay: { root: overlayRoot } } : {}),
        }
      : {
          optionalFeatures: ['local-floor', 'bounded-floor'],
        };

  let session;
  try {
    session = await navigator.xr.requestSession(mode, options);
  } catch (error) {
    const denied = error && (error.name === 'NotAllowedError' || error.name === 'SecurityError');
    return { ok: false, reason: denied ? 'permission' : 'unsupported', error };
  }

  try {
    await gl.xr.setSession(session);
  } catch (error) {
    try {
      await session.end();
    } catch {
      /* session may already be gone */
    }
    return { ok: false, reason: 'render', error };
  }

  let hitSource = null;
  if (mode === 'immersive-ar') {
    try {
      const viewerSpace = await session.requestReferenceSpace('viewer');
      hitSource = await session.requestHitTestSource({ space: viewerSpace });
    } catch (error) {
      try {
        await session.end();
      } catch {
        /* ignore */
      }
      return { ok: false, reason: 'hit-test', error };
    }
  }

  const onSelectHandler = (event) => onSelect && onSelect(event);
  const onEndHandler = () => {
    if (hitSource && typeof hitSource.cancel === 'function') {
      try {
        hitSource.cancel();
      } catch {
        /* ignore */
      }
    }
    onEnd && onEnd();
  };
  session.addEventListener('select', onSelectHandler);
  session.addEventListener('end', onEndHandler);

  return {
    ok: true,
    session,
    hitSource,
    end: async () => {
      try {
        await session.end();
      } catch {
        /* ignore */
      }
    },
  };
}

/**
 * Resolve the current hit-test pose for an AR session.
 * Returns a THREE-compatible { position, quaternion } or null.
 */
export function getHitPose(hitSource, gl) {
  try {
    const frame = gl.xr.getFrame && gl.xr.getFrame();
    const refSpace = gl.xr.getReferenceSpace && gl.xr.getReferenceSpace();
    if (!frame || !refSpace || !hitSource) return null;
    const results = frame.getHitTestResults(hitSource);
    if (!results || results.length === 0) return null;
    const pose = results[0].getPose(refSpace);
    if (!pose) return null;
    return {
      position: {
        x: pose.transform.position.x,
        y: pose.transform.position.y,
        z: pose.transform.position.z,
      },
      orientation: {
        x: pose.transform.orientation.x,
        y: pose.transform.orientation.y,
        z: pose.transform.orientation.z,
        w: pose.transform.orientation.w,
      },
    };
  } catch {
    return null;
  }
}
