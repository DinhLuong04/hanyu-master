"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { SpeakChinese } from "@/features/audio/speak-chinese";

type Word = { id: string; simplified: string; pinyin: string; meaningVi: string };
type RecognitionResult = { results: ArrayLike<ArrayLike<{ transcript: string }>> };
type Recognition = { lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number; onresult: ((event: RecognitionResult) => void) | null; onerror: ((event: { error: string }) => void) | null; onend: (() => void) | null; start: () => void; stop: () => void; abort: () => void };
type SpeechWindow = Window & { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };

export function SpeakingPractice({ words }: { words: Word[] }) {
  const router = useRouter();
  const [wordId, setWordId] = useState(words[0].id);
  const [transcript, setTranscript] = useState("");
  const [listening, setListening] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const recognition = useRef<Recognition | null>(null);
  const word = words.find((item) => item.id === wordId) ?? words[0];

  useEffect(() => () => { recognition.current?.abort(); }, []);

  function start() {
    setMessage("");
    setTranscript("");
    const target = window as SpeechWindow;
    const Constructor = target.SpeechRecognition ?? target.webkitSpeechRecognition;
    if (!Constructor) { setMessage("Trình duyệt này chưa hỗ trợ nhận dạng giọng nói."); return; }
    try {
      const instance = new Constructor();
      recognition.current = instance;
      instance.lang = "zh-CN";
      instance.continuous = false;
      instance.interimResults = false;
      instance.maxAlternatives = 1;
      let received = false;
      let failed = false;
      instance.onresult = (event) => {
        const value = event.results[0]?.[0]?.transcript?.trim();
        if (value) { received = true; setTranscript(value.slice(0, 200)); }
      };
      instance.onerror = (event) => {
        failed = true;
        setMessage(event.error === "not-allowed" || event.error === "service-not-allowed" ? "Bạn chưa cấp quyền microphone hoặc dịch vụ nhận dạng bị chặn." : "Không thể nhận dạng giọng nói. Hãy kiểm tra microphone và thử lại.");
      };
      instance.onend = () => { setListening(false); recognition.current = null; if (!received && !failed) setMessage("Chưa nhận được nội dung. Hãy thử nói lại."); };
      setListening(true);
      instance.start();
    } catch { recognition.current = null; setListening(false); setMessage("Không thể bắt đầu microphone. Hãy thử lại."); }
  }

  async function save() {
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/speaking/attempts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ vocabularyId: word.id, transcript }) });
      const result: { contentMatch?: boolean; message?: string } = await response.json();
      if (!response.ok) { setMessage(result.message ?? "Chưa thể lưu kết quả."); return; }
      setMessage(result.contentMatch ? "Đã lưu: chữ được nhận dạng khớp với từ mẫu." : "Đã lưu: chữ được nhận dạng chưa khớp với từ mẫu.");
      setTranscript("");
      router.refresh();
    } catch { setMessage("Chưa thể kết nối để lưu kết quả."); }
    finally { setSaving(false); }
  }

  return <section className="lesson-player"><label htmlFor="speaking-word">Chọn từ mẫu</label><select id="speaking-word" className="speaking-select" value={wordId} disabled={listening || saving} onChange={(event) => { setWordId(event.target.value); setTranscript(""); setMessage(""); }}>{words.map((item) => <option key={item.id} value={item.id}>{item.simplified} · {item.pinyin} · {item.meaningVi}</option>)}</select><p className="lesson-hanzi" lang="zh-Hans">{word.simplified}</p><p className="lesson-pinyin">{word.pinyin} · {word.meaningVi}</p><SpeakChinese text={word.simplified} /><div className="word-actions">{listening ? <Button type="button" variant="outline" onClick={() => recognition.current?.stop()}>Dừng nghe</Button> : <Button type="button" disabled={saving} onClick={start}>Bắt đầu nói</Button>}{transcript && <Button type="button" variant="outline" disabled={saving} onClick={save}>{saving ? "Đang lưu…" : "Lưu kết quả"}</Button>}</div>{transcript && <p>Trình duyệt nhận dạng: <strong>{transcript}</strong></p>}<p role="status" className="form-message">{message}</p></section>;
}
