import { permanentRedirect } from "next/navigation";

/** The listing model was replaced by freelancer profiles (2026-12-09). */
export default function LegacyListingPage(): never {
  permanentRedirect("/freelancerlar");
}
