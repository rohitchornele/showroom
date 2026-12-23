import { create } from "zustand";

// One unit is one display. Keep positions unbounded so wraparound never
// reverses the direction of travel.
type Navigation = {
  target: number;
  active: number;
  move: (direction: number) => void;
};
export const useGallery = create<Navigation>((set) => ({
  target: 0,
  active: 0,
  move: (direction) =>
    set(({ target }) => ({ target: Math.round(target) + direction })),
}));

export function bindNavigation(
  stage: HTMLElement,
  hover: { x: number; y: number },
  invalidate: () => void,
) {
  const gallery = useGallery;
  let timer: number | undefined;
  let drag: { id: number; x: number; origin: number } | undefined;
  const target = () => gallery.getState().target;
  const seek = (position: number) => gallery.setState({ target: position });
  function settle() {
    window.clearTimeout(timer);
    seek(Math.round(target()));
  }
  function wheel(e: WheelEvent) {
    if (e.ctrlKey || drag) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (!delta) return;
    e.preventDefault();
    const pixels =
      delta * (e.deltaMode === 1 ? 36 : e.deltaMode === 2 ? 180 : 1);
    seek(target() + Math.max(-1, Math.min(1, pixels / 165)));
    window.clearTimeout(timer);
    timer = window.setTimeout(settle, 160);
  }
  function down(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return;
    window.clearTimeout(timer);
    drag = { id: e.pointerId, x: e.clientX, origin: target() };
    if (e.target instanceof Element) e.target.setPointerCapture(e.pointerId);
  }
  function reset() {
    hover.x = hover.y = 0;
    invalidate();
  }
  function pointer(e: PointerEvent) {
    if (drag?.id === e.pointerId) {
      const span = Math.min(340, stage.clientWidth * 0.6);
      seek(drag.origin + (drag.x - e.clientX) / span);
    } else if (!drag && e.pointerType === "mouse") {
      hover.x = e.clientX / stage.clientWidth - 0.5;
      hover.y = 0.5 - e.clientY / stage.clientHeight;
      invalidate();
    }
  }
  function end(e: PointerEvent) {
    if (!drag || drag.id !== e.pointerId) return;
    const displacement = drag.x - e.clientX;
    if (
      e.type === "pointerup" &&
      Math.abs(displacement) > 45 &&
      Math.abs(target() - drag.origin) < 0.5
    )
      seek(drag.origin + Math.sign(displacement));
    drag = undefined;
    reset();
    settle();
  }
  const controller = new AbortController();
  const options = { signal: controller.signal };
  stage.addEventListener("wheel", wheel, { ...options, passive: false });
  stage.addEventListener("pointerdown", down, options);
  stage.addEventListener("pointermove", pointer, options);
  stage.addEventListener("pointerleave", reset, options);
  stage.addEventListener("pointerup", end, options);
  stage.addEventListener("pointercancel", end, options);
  stage.addEventListener("lostpointercapture", end, options);
  return () => {
    controller.abort();
    window.clearTimeout(timer);
  };
}
