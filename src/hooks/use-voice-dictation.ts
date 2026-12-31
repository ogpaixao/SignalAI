import { useRef, useState } from "react";

function wavBlob(chunks: Float32Array[], sampleRate: number) {
  const length = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const samples = new Float32Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    samples.set(chunk, offset);
    offset += chunk.length;
  }
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  const write = (at: number, value: string) =>
    [...value].forEach((char, i) => view.setUint8(at + i, char.charCodeAt(0)));
  write(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  write(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  write(36, "data");
  view.setUint32(40, samples.length * 2, true);
  samples.forEach((sample, i) => {
    const clamped = Math.max(-1, Math.min(1, sample));
    view.setInt16(44 + i * 2, clamped < 0 ? clamped * 32768 : clamped * 32767, true);
  });
  return new Blob([buffer], { type: "audio/wav" });
}

export function useVoiceDictation(onTranscript: (text: string) => void) {
  const [recording, setRecording] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const state = useRef<{
    stream: MediaStream;
    context: AudioContext;
    source: MediaStreamAudioSourceNode;
    processor: ScriptProcessorNode;
    chunks: Float32Array[];
  } | null>(null);

  async function start() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const context = new AudioContext();
      const source = context.createMediaStreamSource(stream);
      const processor = context.createScriptProcessor(4096, 1, 1);
      const chunks: Float32Array[] = [];
      processor.onaudioprocess = (event) =>
        chunks.push(new Float32Array(event.inputBuffer.getChannelData(0)));
      source.connect(processor);
      processor.connect(context.destination);
      state.current = { stream, context, source, processor, chunks };
      setRecording(true);
    } catch {
      setError("Permita o acesso ao microfone para usar o ditado.");
    }
  }

  async function stop() {
    const current = state.current;
    if (!current) return;
    setRecording(false);
    setProcessing(true);
    current.stream.getTracks().forEach((track) => track.stop());
    current.processor.disconnect();
    current.source.disconnect();
    const audio = wavBlob(current.chunks, current.context.sampleRate);
    await current.context.close();
    state.current = null;
    if (audio.size < 2048) {
      setError("A gravação ficou vazia. Grave novamente.");
      setProcessing(false);
      return;
    }
    try {
      const form = new FormData();
      form.append("audio", audio, "ditado.wav");
      const response = await fetch("/api/transcribe", { method: "POST", body: form });
      if (!response.ok) throw new Error(await response.text());
      const reader = response.body?.getReader();
      if (!reader) throw new Error("A transcrição não retornou conteúdo.");
      const decoder = new TextDecoder();
      let pending = "";
      let finalText = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        pending += decoder.decode(value, { stream: true });
        const lines = pending.split("\n");
        pending = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data:")) continue;
          try {
            const event = JSON.parse(line.slice(5).trim()) as { delta?: string; text?: string; type?: string };
            if (event.type === "transcript.text.delta") finalText += event.delta ?? "";
            if (event.type === "transcript.text.done" && event.text) finalText = event.text;
          } catch {
            // Eventos de controle SSE não carregam texto.
          }
        }
      }
      if (!finalText.trim()) throw new Error("Não foi possível reconhecer a fala.");
      onTranscript(finalText.trim());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Falha ao transcrever o áudio.");
    } finally {
      setProcessing(false);
    }
  }

  return { recording, processing, error, start, stop };
}