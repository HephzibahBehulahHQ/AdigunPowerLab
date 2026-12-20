// Production private features stay off pending owner-operated hosted acceptance.
// The development opt-in is only for explicit controlled fixture/preview testing.
export const privateWorkspaceEnabled =
  import.meta.env.DEV && import.meta.env.VITE_PRIVATE_ACCOUNTS === "true";
