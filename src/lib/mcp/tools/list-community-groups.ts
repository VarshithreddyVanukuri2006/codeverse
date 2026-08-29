import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseAnon } from "../supabase";

export default defineTool({
  name: "list_community_groups",
  title: "List community groups",
  description: "List CodeVerse discussion groups and, optionally, the latest messages in one group.",
  inputSchema: {
    slug: z.string().optional().describe("Group slug — when set, returns recent messages for that group."),
    limit: z.number().int().min(1).max(50).default(20).describe("Max rows to return."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ slug, limit }) => {
    const supabase = supabaseAnon();

    if (!slug) {
      const { data, error } = await supabase
        .from("groups")
        .select("slug, name, description, topic, created_at")
        .order("created_at", { ascending: true })
        .limit(limit ?? 20);
      if (error) return { content: [{ type: "text", text: error.message }], isError: true };
      return {
        content: [{ type: "text", text: JSON.stringify(data ?? [], null, 2) }],
        structuredContent: { groups: data ?? [] },
      };
    }

    const { data: group, error: groupError } = await supabase
      .from("groups")
      .select("id, slug, name, description, topic")
      .eq("slug", slug)
      .maybeSingle();
    if (groupError) return { content: [{ type: "text", text: groupError.message }], isError: true };
    if (!group) return { content: [{ type: "text", text: `No group with slug "${slug}".` }], isError: true };

    const { data: messages, error } = await supabase
      .from("group_messages")
      .select("content, created_at")
      .eq("group_id", group.id)
      .order("created_at", { ascending: false })
      .limit(limit ?? 20);
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };

    const payload = { group: { slug: group.slug, name: group.name, topic: group.topic }, messages: messages ?? [] };
    return {
      content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
      structuredContent: payload,
    };
  },
});
