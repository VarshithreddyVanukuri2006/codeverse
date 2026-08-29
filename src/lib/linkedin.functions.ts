import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { linkedinInput, scrapeLinkedIn } from "./linkedin.server";

export type { LinkedInProfile } from "./linkedin.server";

export const fetchLinkedInProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => linkedinInput.parse(data))
  .handler(async ({ data }) => scrapeLinkedIn(data));
