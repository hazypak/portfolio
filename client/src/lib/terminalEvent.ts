/** Lets any part of the page run a command in the terminal on the first screen. */
const EVENT = "terminal:run";

export function runInTerminal(command: string) {
  document.querySelector(".desk")?.scrollIntoView();
  window.dispatchEvent(new CustomEvent(EVENT, { detail: command }));
}

export function onTerminalRun(handler: (command: string) => void) {
  const listen = (event: Event) => handler((event as CustomEvent<string>).detail);
  window.addEventListener(EVENT, listen);
  return () => window.removeEventListener(EVENT, listen);
}
