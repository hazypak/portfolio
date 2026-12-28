import { Wallpaper } from "@/components/Wallpaper";
import { MacWindow } from "@/components/MacWindow";

/** Static page for unknown addresses; no script runs here. */
export function NotFound() {
  return (
    <main className="not-found">
      <Wallpaper id="nf-arch" />
      <MacWindow title="Page not found">
        <div className="not-found__body">
          <h1>There is nothing at this address</h1>
          <p>
            The link may be old or mistyped. Everything on this site is on the
            home page.
          </p>
          <a className="btn btn--primary" href="/">
            Go to the home page
          </a>
        </div>
      </MacWindow>
    </main>
  );
}
