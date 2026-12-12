"use client";

import { useState } from "react";
import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { chooseChineseVoice } from "./chinese-voice";

export function SpeakChinese({ text }: { text: string }) {
  const [rate, setRate] = useState("1");
  const [message, setMessage] = useState("");

  function speak() {
    setMessage("");
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      setMessage("Trình duyệt này chưa hỗ trợ đọc văn bản.");
      return;
    }
    const voice = chooseChineseVoice(window.speechSynthesis.getVoices());
    if (!voice) {
      setMessage("Chưa tìm thấy giọng đọc tiếng Trung. Hãy thử lại hoặc cài giọng tiếng Trung cho thiết bị.");
      return;
    }
    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = voice.lang;
      utterance.voice = voice;
      utterance.rate = Number(rate);
      utterance.onerror = () => setMessage("Không thể phát âm lúc này. Hãy kiểm tra âm thanh và thử lại.");
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    } catch {
      setMessage("Không thể phát âm lúc này. Hãy kiểm tra âm thanh và thử lại.");
    }
  }

  return <div className="speak-controls">
    <Button type="button" variant="outline" onClick={speak}><Volume2 size={17} aria-hidden="true" /> Nghe phát âm</Button>
    <label>Tốc độ <select aria-label="Tốc độ phát âm" value={rate} onChange={(event) => setRate(event.target.value)}><option value="0.75">0.75×</option><option value="1">1×</option><option value="1.25">1.25×</option></select></label>
    <p role="status" aria-live="polite">{message}</p>
  </div>;
}
