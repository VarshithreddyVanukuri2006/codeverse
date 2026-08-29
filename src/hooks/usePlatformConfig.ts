import { useQuery } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import {
  CONFIG_KEY_GAME_WEIGHTS,
  CONFIG_KEY_TIERS,
  DEFAULT_GAME_WEIGHTS,
  DEFAULT_TIER_LADDER,
  parseGameWeights,
  parseLadder,
  type EditableTier,
  type GameWeights,
} from "@/lib/platform-config";

export type PlatformConfig = { ladder: EditableTier[]; weights: GameWeights };

export async function fetchPlatformConfig(): Promise<PlatformConfig> {
  const { data, error } = await supabase
    .from("platform_config")
    .select("key, value")
    .in("key", [CONFIG_KEY_TIERS, CONFIG_KEY_GAME_WEIGHTS]);
  if (error) throw new Error(error.message);

  const byKey = new Map((data ?? []).map((r) => [r.key, r.value]));
  return {
    ladder: byKey.has(CONFIG_KEY_TIERS)
      ? parseLadder(byKey.get(CONFIG_KEY_TIERS))
      : DEFAULT_TIER_LADDER,
    weights: byKey.has(CONFIG_KEY_GAME_WEIGHTS)
      ? parseGameWeights(byKey.get(CONFIG_KEY_GAME_WEIGHTS))
      : DEFAULT_GAME_WEIGHTS,
  };
}

export function usePlatformConfig() {
  return useQuery({
    queryKey: ["platform-config"],
    queryFn: fetchPlatformConfig,
    staleTime: 60_000,
  });
}
