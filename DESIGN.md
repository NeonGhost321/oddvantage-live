# MotionSites Smoothie Bowls

## Mission
Create implementation-ready, token-driven UI guidance for MotionSites smoothie-bowls preview that is optimized for consistency, accessibility, and fast delivery across web app surfaces.

## Brand
- Product/brand: MotionSites Smoothie Bowls
- URL: https://motionsites.ai/preview/smoothie-bowls
- Audience: website visitors and product users
- Product surface: web app

## Style Foundations
- Visual style: structured, tokenized, content-first
- Main font style: font.family.primary=system-ui (Inter-like), font.family.stack=-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif, font.size.base=1rem, font.weight.base=400, font.lineHeight.base=1.5
- Typography scale: font.size.xs=.75rem, font.size.sm=.875rem, font.size.base=1rem, font.size.lg=1.125rem, font.size.xl=1.25rem, font.size.2xl=1.5rem, font.size.3xl=1.875rem, font.size.4xl=2.25rem
- Color palette: color.text.primary=#ffffff, color.text.secondary=#a1a1aa, color.text.tertiary=#71717a, color.text.inverse=#000000, color.surface.base=#0b0b0c, color.surface.muted=#121214, color.surface.raised=#141416, color.surface.strong=#1b1b1f, color.border.default=#27272a, color.border.muted=#3f3f46, color.border.strong=#52525b, color.focus.ring=#8b5cf6
- Spacing scale: space.1=.25rem, space.2=.5rem, space.3=.75rem, space.4=1rem, space.5=1.25rem, space.6=1.5rem, space.8=2rem, space.10=2.5rem
- Radius/shadow/motion tokens: radius.xs=.125rem, radius.sm=4px, radius.md=6px, radius.lg=8px, radius.xl=12px, radius.2xl=16px | shadow.1=0 0 #0000 | motion.duration.1=150ms

## Accessibility
- Target: WCAG 2.2 AA
- Keyboard-first interactions required.
- Focus-visible rules required.
- Contrast constraints required.

## Writing Tone
Concise, confident, implementation-focused.

## Rules: Do
- Use semantic tokens, not raw hex values, in component guidance.
- Every component must define states for default, hover, focus-visible, active, disabled, loading, and error.
- Component behavior should specify responsive and edge-case handling.
- Interactive components must document keyboard, pointer, and touch behavior.
- Accessibility acceptance criteria must be testable in implementation.

## Rules: Don't
- Do not allow low-contrast text or hidden focus indicators.
- Do not introduce one-off spacing or typography exceptions.
- Do not use ambiguous labels or non-descriptive actions.
- Do not ship component guidance without explicit state rules.

## Guideline Authoring Workflow
1. Restate design intent in one sentence.
2. Define foundations and semantic tokens.
3. Define component anatomy, variants, interactions, and state behavior.
4. Add accessibility acceptance criteria with pass/fail checks.
5. Add anti-patterns, migration notes, and edge-case handling.
6. End with a QA checklist.

## Required Output Structure
- Context and goals.
- Design tokens and foundations.
- Component-level rules (anatomy, variants, states, responsive behavior).
- Accessibility requirements and testable acceptance criteria.
- Content and tone standards with examples.
- Anti-patterns and prohibited implementations.
- QA checklist.

## Component Rule Expectations
- Include keyboard, pointer, and touch behavior.
- Include spacing and typography token requirements.
- Include long-content, overflow, and empty-state handling.
- Include known page component density: buttons, links, inputs, cards, navigation, lists

## Quality Gates
- Every non-negotiable rule must use "must".
- Every recommendation should use "should".
- Every accessibility rule must be testable in implementation.
- Teams should prefer system consistency over local visual exceptions.

---
*Source: https://motionsites.ai/preview/smoothie-bowls (Tailwind v4.3.3, CSS variables, system-ui font stack)*
*Extraction: design-md-inspector skill (content-script + normalize + generate-design-md)*
*Date: 2026-12-20*
