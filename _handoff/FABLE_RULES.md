# Fable / Coding Model Rules — 111 Qur’an

Use these rules while generating code.

## Absolute rules

1. Build in `D:\_111Quraan`.
2. Use MySQL + Django + React TypeScript.
3. Do not turn this into a generic Quran app. The main experience is the 111 direct messages.
4. Do not hard-code Quran Arabic in React components. Read from backend/database.
5. Do not generate public tafsir/explanations at runtime.
6. Only approved/published DirectAddress content appears in public APIs.
7. Keep V1 simple and working before adding extras.
8. All private journal/progress endpoints must require authentication.
9. Include README setup steps.
10. Include tests for core backend endpoints.

## Coding rules

- Use clear, boring, maintainable code.
- Prefer Django REST Framework ModelViewSet/ListAPIView where suitable.
- Use serializers to control public fields.
- Use `select_related` and `prefetch_related` for DirectAddress APIs.
- Validate review status transitions.
- Use environment variables.
- Keep frontend components small.
- Use TypeScript types for API responses.
- Handle loading/error/empty states.

## Naming rules

Product terms:

- Use `DirectAddress` for one curated Quran direct-message item.
- Use `DirectMessage` only as UI label if needed.
- Use category keys:
  - `ay_imaan_walo`
  - `ay_logo`
  - `ay_insaan`
  - `other`

## UI rules

- Use dark emerald/gold theme.
- Arabic text must be large and RTL.
- Every direct-message card must show action-oriented copy.
- Keep Dashboard focused on one daily message.
- Deep Dive should be optional, not forced.

## Content rules

- Treat explanation fields as editorial content.
- Add status, reviewer, and source fields.
- Do not show draft/rejected content publicly.
- Guided Help must retrieve approved content only.
- If unsure, show safe fallback rather than inventing an answer.

## V1 feature limits

Do not build these unless explicitly requested later:

- Prayer times
- Donations
- Social comments
- Group discussions
- Audio player as main feature
- Native mobile app
- Complex AI fatwa system
- Marketplace
- Leaderboard

## Final deliverables expected

- Working backend
- Working frontend
- MySQL configuration
- Import commands
- Seed data support
- Admin review workflow
- README
- Tests
