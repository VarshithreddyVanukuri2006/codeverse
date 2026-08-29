import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { MessageSquareCode, X } from "lucide-react";
import { toast } from "sonner";

import { Conversation, ConversationContent, ConversationScrollButton } from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Button } from "@/components/ui/button";
import { chatWithAgent } from "@/lib/ai.functions";
import { VERSE_ASK_EVENT } from "@/lib/tiers";
import { useAuth } from "@/hooks/useAuth";

import logo from "@/assets/codeverse-logo.png";

type ChatMsg = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "Explain sliding window with an example",
  "How does the AI Judge score my code?",
  "How do I climb to the next coder tier?",
  "Review my time complexity",
];

export function VerseAgent({ context }: { context?: string }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const chat = useServerFn(chatWithAgent);
  const { user } = useAuth();

  const send = useMutation({
    mutationFn: async (text: string) => {
      const next: ChatMsg[] = [...messages, { role: "user", content: text }];
      setMessages(next);
      return chat({ data: { messages: next, ...(context ? { context } : {}) } });
    },
    onSuccess: (res) => setMessages((m) => [...m, { role: "assistant", content: res.reply }]),
    onError: (err: Error) => toast.error(err.message || "Verse could not answer right now."),
  });

  const submit = (text: string) => {
    const value = text.trim();
    if (!value || send.isPending) return;
    if (!user) {
      toast.error("Sign in to chat with Verse.");
      return;
    }
    setInput("");
    send.mutate(value);
  };

  // Let any page open Verse with a question already asked (e.g. tier coaching).
  const submitRef = useRef(submit);
  submitRef.current = submit;
  useEffect(() => {
    const handler = (e: Event) => {
      const prompt = (e as CustomEvent<string>).detail;
      if (!prompt) return;
      setOpen(true);
      submitRef.current(prompt);
    };
    window.addEventListener(VERSE_ASK_EVENT, handler);
    return () => window.removeEventListener(VERSE_ASK_EVENT, handler);
  }, []);




  return (
    <>
      {!open && (
        <Button
          variant="hero"
          size="lg"
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-50 gap-2 rounded-full"
        >
          <MessageSquareCode />
          Ask Verse AI
        </Button>
      )}

      {open && (
        <div className="fixed bottom-5 right-5 z-50 flex h-[min(640px,80vh)] w-[min(420px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-panel">
          <div className="flex items-center gap-3 border-b border-border/60 px-4 py-3">
            <img src={logo} alt="" width={28} height={28} className="h-7 w-7" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">Verse — AI mentor</p>
              <p className="truncate text-xs text-muted-foreground">
                Hints, debugging, complexity & interviews
              </p>
            </div>
            <Button variant="ghost" size="icon-sm" onClick={() => setOpen(false)} aria-label="Close AI assistant">
              <X />
            </Button>
          </div>

          <Conversation className="flex-1">
            <ConversationContent className="gap-4">
              {messages.length === 0 && (
                <div className="space-y-3 py-6">
                  <p className="text-sm text-muted-foreground">
                    Hi! I'm Verse. Ask me anything about a problem, your code, or how CodeVerse works.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        onClick={() => submit(s)}
                        className="rounded-full border border-border bg-secondary/60 px-3 py-1.5 text-xs text-secondary-foreground transition-colors hover:border-primary/60 hover:text-primary"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((m, i) => (
                <Message from={m.role} key={i}>
                  <MessageContent
                    className={
                      m.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-transparent p-0 text-foreground"
                    }
                  >
                    <MessageResponse>{m.content}</MessageResponse>
                  </MessageContent>
                </Message>
              ))}

              {send.isPending && <Shimmer>Thinking…</Shimmer>}
            </ConversationContent>
            <ConversationScrollButton />
          </Conversation>

          <div className="border-t border-border/60 p-3">
            <PromptInput
              onSubmit={(_msg, e) => {
                e.preventDefault();
                submit(input);
              }}
            >
              <PromptInputTextarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Verse about code, complexity, hints…"
              />
              <PromptInputFooter className="justify-end">
                <PromptInputSubmit
                  {...(send.isPending ? { status: "submitted" as const } : {})}
                  disabled={!input.trim() || send.isPending}
                />
              </PromptInputFooter>
            </PromptInput>
          </div>
        </div>
      )}
    </>
  );
}
