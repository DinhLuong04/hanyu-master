---
name: implement-ui
description: Build or change HanYu Master screens with Vietnamese UI, Simplified Chinese learning content, responsive behavior, and real interactions.
---

# Implement UI

Use for pages, components, interaction states, responsive layout, or accessibility work.

1. Follow existing components and design tokens before adding dependencies. Keep learner-facing labels in Vietnamese and display Chinese text in Simplified characters.
2. Make every visible control perform its stated action or show a clear disabled reason. Connect mutations to real app behavior; do not create demo-only progress.
3. Cover loading, empty, error, validation, pending, success, and recovery states that apply to the flow.
4. Use semantic HTML, keyboard access, visible focus, labels, and non-color status cues. Design mobile-first and avoid fixed widths that overflow.
5. Verify the requested viewport and browser when available. Report visual checks separately from typecheck/build; do not claim WCAG conformance without evidence.
