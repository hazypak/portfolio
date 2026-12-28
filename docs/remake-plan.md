# Portfolio remake plan (28 December 2026)

Branch `remake-opus-5-6`. Nothing reaches production until the owner approves the merge.

## Who it is for, and the one action

A business owner in the UAE, or someone checking a university or work application, who wants to see quickly that
Muhammad Hazqeel builds things that run. The action is a message through the contact form.

## The look

A Mac desktop, drawn from scratch. The wallpaper is made of the arches in his own logo, in cool greys and one blue,
with the wide dot grid across the top right. No neon, no ivory or orange, no blurred glows, no coloured dots before
titles, no small label above each heading, no sections fading in.

- Type: Mona Sans, one variable file, wide and tight for headings, normal width for text. It replaces the serif.
- Colour: grey page, white windows, near-black text, one blue. Dark mode uses blue-black instead of flat black.
- Rhythm: light desktop, light work, a dark band for the private systems, light again, wallpaper at the end.

## The memorable moment

The first screen works like a desktop. His live sites are windows: drag them, send them to the Dock, bring them back.
Bit hops to whichever window is in front, and waits on the Dock when all are put away. Phones show one window at a time,
switched from the Dock.

## Sections

1. Desktop: name, what he does, two buttons, the windows, the Dock and Bit.
2. Live sites: five full-width windows that pile up as you scroll, each title bar staying visible. Plain CSS `sticky`,
   no scroll script. Each shows the site on a computer and on a phone.
3. Private systems: the agent network and the content pipeline as moving diagrams, and this site's own security
   headers in a terminal.
4. Experience: the two businesses, then PBSMUN with a delegate's placard.
5. Certificates: one Finder-style gallery for all eight, with details, PDF and verify links. Then education.
6. Contact: a new-message window that uses the existing contact API, and the footer.

## Motion budget

One moment (the desktop). Small answers to actions: Dock magnification, theme wipe, Send turning into a drawn tick.
All of it stops or becomes a plain change under reduced motion.

## Stack: stay on Vite and React, add pre-rendering

Next.js would add a runtime and a stricter content-security setup for a one-page site and would not make it faster.
Instead the build renders the page to static HTML, so text appears before any script and search engines read it all.
The unused router, animation library and two of the three fonts go. Unknown addresses get a proper 404 page instead of
the home page. The URL, the PDF downloads, `llms.txt` and the contact API stay as they are.
