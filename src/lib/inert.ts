/**
 * While a full-screen dialog is open, make everything else on the page inert
 * (no focus, no clicks, hidden from assistive tech). The returned undo function
 * lifts that and gives focus back to whatever had it when the dialog opened.
 */
export function inertOutside(dialog: HTMLElement): () => void {
  const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const others = Array.from(document.body.children).filter(
    (n): n is HTMLElement => n instanceof HTMLElement && n !== dialog && !n.contains(dialog) && !n.hasAttribute("inert")
  );
  others.forEach((n) => n.setAttribute("inert", ""));
  return () => {
    others.forEach((n) => n.removeAttribute("inert"));
    if (opener?.isConnected && opener !== document.body) opener.focus({ preventScroll: true });
  };
}
