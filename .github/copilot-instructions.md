# Mesa workspace guidance

- Keep customer and manager workflows visibly distinct and responsive.
- Treat local state and demo payment selections as prototypes, never as production persistence or captured money.
- Read `docs/architecture.md` before implementing API, realtime, QR security, or payment integrations.
- Keep visual styles in `src/App.css` and global tokens in `src/index.css`.
- Validate changes with `npm run build`; run `npm run lint` when touching TypeScript or JSX.