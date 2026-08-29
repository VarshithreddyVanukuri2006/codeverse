import { useQuery } from "@tanstack/react-query";
import { Megaphone } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export function AnnouncementBanner() {
  const { data } = useQuery({
    queryKey: ["announcements-active"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("announcements")
        .select("id, title, body, kind, pinned, created_at")
        .eq("active", true)
        .order("pinned", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(3);
      if (error) throw error;
      return data ?? [];
    },
  });

  if (!data?.length) return null;

  return (
    <div className="border-b border-border/60 bg-card/60">
      {data.map((a) => (
        <div
          key={a.id}
          className={cn(
            "mx-auto flex max-w-6xl items-start gap-2 px-4 py-2 text-sm",
            a.kind === "warning" && "text-destructive",
            a.kind === "success" && "text-success",
          )}
        >
          <Megaphone className="mt-0.5 size-4 shrink-0" />
          <p>
            <span className="font-semibold">{a.title}</span>
            {a.body ? <span className="text-muted-foreground"> — {a.body}</span> : null}
          </p>
        </div>
      ))}
    </div>
  );
}
