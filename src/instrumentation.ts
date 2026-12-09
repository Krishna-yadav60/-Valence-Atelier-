export async function register() {
  if (
    process.env.NEXT_RUNTIME === "nodejs" &&
    process.env.NODE_ENV !== "test" &&
    process.env.DISABLE_BACKGROUND_SCHEDULER !== "true"
  ) {
    const { startBackgroundScheduler } = await import("@/lib/engines/scheduler");
    startBackgroundScheduler();
  }
}
