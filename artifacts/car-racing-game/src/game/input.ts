type KeyCallback = () => void;

interface InputHandlers {
  onLeft: KeyCallback;
  onRight: KeyCallback;
  onNitro: KeyCallback;
  onPause: KeyCallback;
}

export function setupKeyboard(handlers: InputHandlers): () => void {
  const pressed = new Set<string>();

  const keydown = (e: KeyboardEvent) => {
    if (pressed.has(e.code)) return;
    pressed.add(e.code);

    if (e.code === "ArrowLeft" || e.code === "KeyA") {
      e.preventDefault();
      handlers.onLeft();
    } else if (e.code === "ArrowRight" || e.code === "KeyD") {
      e.preventDefault();
      handlers.onRight();
    } else if (e.code === "Space" || e.code === "ShiftLeft" || e.code === "ShiftRight") {
      e.preventDefault();
      handlers.onNitro();
    } else if (e.code === "Escape" || e.code === "KeyP") {
      handlers.onPause();
    }
  };

  const keyup = (e: KeyboardEvent) => {
    pressed.delete(e.code);
  };

  window.addEventListener("keydown", keydown);
  window.addEventListener("keyup", keyup);

  return () => {
    window.removeEventListener("keydown", keydown);
    window.removeEventListener("keyup", keyup);
  };
}

export function setupSwipe(
  element: HTMLElement,
  handlers: { onLeft: KeyCallback; onRight: KeyCallback; onNitro: KeyCallback }
): () => void {
  let startX = 0;
  let startY = 0;
  let startTime = 0;

  const touchstart = (e: TouchEvent) => {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    startTime = Date.now();
  };

  const touchend = (e: TouchEvent) => {
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    const dt = Date.now() - startTime;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 10 && dt < 200) {
      handlers.onNitro();
      return;
    }

    if (dist < 20) return;

    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx < -20) handlers.onLeft();
      else if (dx > 20) handlers.onRight();
    } else {
      if (dy < -40) handlers.onNitro();
    }
  };

  element.addEventListener("touchstart", touchstart, { passive: true });
  element.addEventListener("touchend", touchend, { passive: true });

  return () => {
    element.removeEventListener("touchstart", touchstart);
    element.removeEventListener("touchend", touchend);
  };
}
