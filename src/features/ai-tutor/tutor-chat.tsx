"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

type Message = { id: string; role: "USER" | "ASSISTANT"; content: string; complete: boolean };
type Event = { type?: string; conversationId?: string; text?: string; message?: string };

export function TutorChat({ initialConversationId, initialMessages, configured }: { initialConversationId?: string; initialMessages: Message[]; configured: boolean }) {
  const router = useRouter();
  const [conversationId, setConversationId] = useState(initialConversationId);
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("");

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = input.trim();
    if (!text || pending) return;
    const userId = crypto.randomUUID();
    const assistantId = crypto.randomUUID();
    setMessages((items) => [...items, { id: userId, role: "USER", content: text, complete: true }, { id: assistantId, role: "ASSISTANT", content: "", complete: false }]);
    setInput("");
    setStatus("");
    setPending(true);
    let finished = false;
    let currentConversation = conversationId;
    try {
      const response = await fetch("/api/ai-tutor", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...(conversationId ? { conversationId } : {}), message: text }) });
      if (!response.ok || !response.body) {
        const result: { message?: string } = await response.json();
        setMessages((items) => items.filter((item) => item.id !== userId && item.id !== assistantId));
        setInput(text);
        setStatus(result.message ?? "Chưa thể gửi tin nhắn. Hãy thử lại.");
        return;
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const chunk = await reader.read();
        buffer += decoder.decode(chunk.value, { stream: !chunk.done });
        let newline: number;
        while ((newline = buffer.indexOf("\n")) >= 0) {
          const line = buffer.slice(0, newline);
          buffer = buffer.slice(newline + 1);
          if (!line) continue;
          const item = JSON.parse(line) as Event;
          if (item.type === "start" && item.conversationId) { currentConversation = item.conversationId; setConversationId(item.conversationId); }
          if (item.type === "delta" && item.text) setMessages((items) => items.map((message) => message.id === assistantId ? { ...message, content: message.content + item.text } : message));
          if (item.type === "error") setStatus(item.message ?? "Chưa thể tạo câu trả lời.");
          if (item.type === "done") { finished = true; setMessages((items) => items.map((message) => message.id === assistantId ? { ...message, complete: true } : message)); }
        }
        if (chunk.done) break;
      }
      if (!finished) setStatus((current) => current || "Câu trả lời bị gián đoạn và chưa được lưu. Hãy thử lại.");
      if (finished && currentConversation && !initialConversationId) router.replace(`/app/ai?c=${encodeURIComponent(currentConversation)}`);
      else if (finished) router.refresh();
    } catch {
      setStatus("Kết nối bị gián đoạn. Hãy kiểm tra lịch sử và thử lại.");
    } finally { setPending(false); }
  }

  return <section className="tutor-chat" aria-label="Trò chuyện với gia sư AI"><div className="tutor-messages" aria-live="polite">{messages.length ? messages.map((message) => <article key={message.id} className={`tutor-message ${message.role === "USER" ? "is-user" : ""}`}><strong>{message.role === "USER" ? "Bạn" : "Gia sư AI"}</strong><p>{message.content || (message.role === "ASSISTANT" && pending ? "Đang trả lời…" : "")}</p>{!message.complete && message.content && !pending && <small>Câu trả lời chưa hoàn tất.</small>}</article>) : <p>Hãy hỏi về từ vựng, ngữ pháp hoặc một tình huống giao tiếp.</p>}</div>{!configured && <p role="status">Gia sư AI chưa được cấu hình. Vui lòng liên hệ người quản trị.</p>}<form onSubmit={send}><label htmlFor="tutor-input">Tin nhắn của bạn</label><textarea id="tutor-input" maxLength={1500} value={input} onChange={(event) => setInput(event.target.value)} disabled={!configured || pending} placeholder="Ví dụ: Giải thích cách dùng 你好" /><div className="tutor-submit"><span>{input.length}/1500</span><Button type="submit" disabled={!configured || pending || !input.trim()}>{pending ? "Đang trả lời…" : "Gửi"}</Button></div><p className="form-message" role="status">{status}</p></form></section>;
}
