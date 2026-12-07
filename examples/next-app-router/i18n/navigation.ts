import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

/** Locale-aware `Link`: `<Link href="/demo/input">` points to `/si/demo/input` in Sinhala. */
export const { Link } = createNavigation(routing);
