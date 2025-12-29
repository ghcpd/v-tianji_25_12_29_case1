# GitHub Discussions: Frontend Architecture & Standardization

---

## Discussion Topic 1: State Management Library Selection

**Status:** Open for Community Input  
**Priority:** High

### Context

Our codebase currently has three separate state management implementations—**Zustand**, **Jotai**, and **Recoil**—running as parallel proof-of-concepts. This flexibility was valuable during exploration, and we've learned something unique from each:

- **Zustand** feels minimal and straightforward, with familiar Redux-like patterns
- **Jotai** offers a more granular, atoms-first approach with better code splitting potential
- **Recoil** provides powerful features like selectors and effects, but introduces experimental APIs

However, maintaining all three is becoming a maintenance burden. When reviewing PRs, we're seeing contributors naturally gravitate toward different libraries, creating inconsistency in how state flows through the application. New contributors also have to decide between three approaches with no clear guidance.

### Why This Matters Now

- **Inconsistency**: Global state is accessed differently depending on which library is used, making the codebase harder to navigate
- **Dependency Management**: We're bundling code for libraries we may not ultimately use
- **Onboarding**: New contributors have three valid patterns to learn, delaying productive work
- **DevTools/Middleware**: Each library has different DevTools integration and debugging experiences
- **Bundle Size**: Adding all three libraries inflates our production bundle unnecessarily

### Open Questions We Need to Answer Together

1. **Learning Curve vs. Power**: Do we value ease-of-entry and simplicity over advanced features like Recoil's selectors? How much does this matter for our contributor base?

2. **Scale and Growth**: What's our projected application complexity? Does a smaller app benefit from Zustand's simplicity, or should we choose something with more scalability built in?

3. **Async Operations**: How much async state management will we need? (This is where the libraries diverge significantly in ergonomics.)

4. **Community Standards**: Are there frameworks or ecosystems we want to align with? (e.g., if we use React Query/TanStack Query, does that influence our choice?)

5. **Migration Path**: If we choose one library, how do we migrate existing POC code? What's the effort vs. benefit?

### What We're NOT Asking

- "Which library is objectively best?" (It depends on context.)
- "What's trending on Twitter?" (Popularity isn't a technical criterion.)

### What We'd Love From Contributors

- **Experience reports**: If you've used any of these libraries in production, what were the pain points or wins?
- **Use cases**: What state patterns will be most common in our app?
- **Maintenance concerns**: Is anyone worried about maintenance burden or library stability?
- **Future-proofing**: What's your gut feeling about each library's long-term viability?

---

## Discussion Topic 2: Component Architecture Pattern

**Status:** Open for Community Input  
**Priority:** High

### Context

Looking at our current components, we have a mix of patterns:

- Some components manage their own local state with `useState`
- Some use stateless, props-driven designs
- Some integrate directly with global state
- Some components combine all three approaches

For example, our `Dashboard` component fetches data locally, while we have architectural room for data-fetching hooks or global cache management. There's no enforced pattern, which means:

- Code reviews become subjective ("Should this use global state or props?")
- New contributors aren't sure which approach to take
- It's hard to refactor or optimize later when the architecture isn't clear

### Why This Matters Now

- **Code Review Consistency**: Without patterns, reviewers have different expectations
- **Testing**: Components with mixed responsibilities are harder to test in isolation
- **Refactoring**: Clear patterns make it safer to restructure code as the app grows
- **Scalability**: As we add more features, pattern ambiguity will slow us down
- **Documentation**: Clear patterns are easier to document and teach

### Open Questions We Need to Answer Together

1. **Container vs. Presentational**: Should we use a container/presentational split, or is that pattern outdated for modern React with hooks?

2. **State Responsibility**: When should a component own its state? Are there clear boundaries? (e.g., form state lives locally, but user preferences live globally?)

3. **Custom Hooks as Composition**: How much business logic should live in custom hooks vs. components? Where's the line?

4. **Props Drilling**: At what depth do we introduce context/global state to avoid excessive prop passing?

5. **Error Boundaries & Loading States**: Should these be handled consistently across all components, or per-domain?

### What We're NOT Asking

- "What's the 'React way'?" (There are many valid ways.)
- "Should we use [popular pattern from library X]?" (We evaluate on our own merits.)

### What We'd Love From Contributors

- **Pain points**: Where does our current mixed approach cause confusion or bugs?
- **Preferences**: Do you prefer components that are "fat" and self-contained, or "thin" and heavily integrated with global state?
- **Testing perspective**: From a testing standpoint, what component structure would be easiest to work with?
- **Real-world examples**: Can you point to architectural patterns from projects you admire?

---

## Discussion Topic 3: Data Fetching Strategy

**Status:** Open for Community Input  
**Priority:** Medium-High

### Context

Our data fetching currently falls into two camps:

- **Native `fetch()` calls**: The `Dashboard` component fetches directly with `try/catch` blocks
- **Custom `useDataFetching` hook**: Provides retry logic, refetch intervals, and callback handlers

This creates inconsistency:

- Some API calls have retry logic, others don't
- Caching behavior is undefined or duplicated per component
- Error handling varies (some show user messages, others silently fail)
- If a component needs the same data, we make duplicate requests with no deduplication

As the app grows, this fragmentation will lead to:
- Performance issues (redundant network requests)
- User confusion (inconsistent loading/error states)
- Hard-to-maintain state management for async operations

### Why This Matters Now

- **Network Efficiency**: We're potentially wasting bandwidth and battery life with duplicate requests
- **User Experience**: Users see inconsistent loading states, error messages, and delays
- **Developer Experience**: Contributors reimplement caching and error handling from scratch
- **Debugging**: It's hard to track API request patterns when they're scattered across components
- **Testing**: Mocking/testing fetch calls is harder when they're coupled tightly to components

### Open Questions We Need to Answer Together

1. **Query Library or Custom?**: Should we use a library like React Query (TanStack Query), SWR, or Apollo, or invest in a robust custom solution?

2. **Caching Strategy**: How long should data live in cache? Should it be automatic, or should developers opt-in per request?

3. **Request Deduplication**: If two components request the same endpoint simultaneously, should we deduplicate the request?

4. **Background Refetch**: Should we refetch stale data in the background, or wait for explicit user action?

5. **Offline Support**: Do we need to handle offline scenarios, or is a simple online/offline indicator enough?

6. **Error Handling**: Should API errors go to global error state, component state, or a combination?

### What We're NOT Asking

- "Which library is best?" (We evaluate on context and trade-offs.)
- "Should we use GraphQL?" (That's a different discussion.)

### What We'd Love From Contributors

- **API patterns**: What endpoints will our backend expose? Anything unusual or complex?
- **Experience with tools**: Have you used React Query, SWR, or similar? What did you like or dislike?
- **Performance concerns**: Are you worried about network overhead or cache invalidation complexity?
- **Offline/reliability**: Is offline support important for our users, or are we always-online?
- **Real-world scenarios**: What data-fetching patterns have you seen work well?

---

## Next Steps

We want to move forward thoughtfully as a community. Here's what happens next:

1. **Discussion Period** (1-2 weeks): Comment with your perspectives, trade-offs, and experiences
2. **Synthesis** (maintainers): We'll synthesize input and identify areas of agreement
3. **RFC or Decision** (TBD): Based on community input, we'll either open an RFC for deeper design or make a decision
4. **Rollout**: Once decided, we'll create migration guides and architecture documentation

**Please comment below—all perspectives are welcome, whether you're deeply familiar with the codebase or brand new.**

---

## How to Contribute to This Discussion

- 💭 **Share experience**: "We used X in production and here's what happened..."
- ❓ **Ask clarifying questions**: "What about this edge case?"
- 🤔 **Explore trade-offs**: "If we choose X, what do we gain/lose?"
- 📚 **Reference examples**: "Project Y solved this elegantly by..."
- 🎯 **State preferences**: "I lean toward X because..."

**Thank you for being part of this journey. Your input shapes our architecture.**
