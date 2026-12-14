import dev from "./.env";

export function getHost() {
  if (dev.HOST) {
    return dev.HOST;
  }
}

// @ts-expect-error
if (dev.WATCH) {
  // TS2339: Property WATCH does not exist on type { DEBUG: string; }
}
