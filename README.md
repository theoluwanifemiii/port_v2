# Idea to Real: landing page

Next.js (App Router) + React + TypeScript build of the "08 The Reach" design.

```bash
cd idea-to-real
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

- `app/Landing.tsx`: the whole page (client component: persona tabs, curriculum deck, FAQ, booking modal).
- `app/globals.css`: hover states and the scroll-driven curriculum/outcomes animations.
- The design is a 1440px artboard; `Landing.tsx` scales it down with CSS `zoom` on narrower screens.

Placeholders still in the copy: early-bird deadline, contact email, social links, the PekinsonX FAQ answer.
The booking modal moves to its "Opening checkout" step but does not call Paystack yet.
