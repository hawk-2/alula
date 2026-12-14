export type MotionSpeed = 'instant' | 'quick' | 'standard' | 'emphasized';

/** Read the effective timing from the same scope as the animated element. */
export function motionTiming(element: Element, speed: MotionSpeed = 'standard', exit = false): KeyframeAnimationOptions {
  const styles = element.ownerDocument.defaultView?.getComputedStyle(element);
  const duration = styles?.getPropertyValue(`--al-motion-duration-${speed}`).trim();
  const easing = styles?.getPropertyValue(`--al-motion-easing-${exit ? 'exit' : 'standard'}`).trim();
  return { duration: duration ? parseFloat(duration) * (duration.endsWith('ms') ? 1 : 1000) : 0, easing: easing || 'linear' };
}
