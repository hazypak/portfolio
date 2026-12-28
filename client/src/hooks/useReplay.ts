import { useInView } from "@/hooks/useInView";

/**
 * A small animation that plays once when it comes on screen, and again when
 * the pointer enters. One that is still playing is left to finish, so moving
 * in and out never makes it jump.
 */
export function useReplay<T extends Element>() {
  const [ref, inView] = useInView<T>();
  return {
    ref,
    "data-run": inView || undefined,
    onPointerEnter: () => {
      for (const animation of ref.current?.getAnimations({ subtree: true }) ?? [])
        if (
          animation instanceof CSSAnimation &&
          animation.timeline === document.timeline &&
          animation.playState === "finished"
        )
          animation.play();
    },
  };
}
