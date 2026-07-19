import { useCallback, useEffect, useRef, useState } from "react";

// Wraps the browser's Web Speech API (SpeechRecognition / webkitSpeechRecognition)
// so any component can add "speak your search" with a couple of lines.
// Gracefully reports `supported: false` on browsers that don't implement it
// (e.g. Firefox desktop, some older Safari builds) so callers can hide/disable
// the mic button instead of throwing.
export function useVoiceSearch({ onResult, lang = "en-IN" } = {}) {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  const recognitionRef = useRef(null);

  const SpeechRecognition =
    typeof window !== "undefined"
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const supported = !!SpeechRecognition;

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const start = useCallback(() => {
    if (!supported) {
      setError("Voice search isn't supported in this browser. Try Chrome or Edge.");
      return;
    }
    setError("");

    const recognition = new SpeechRecognition();
    recognition.lang = lang;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);
    recognition.onerror = (e) => {
      setListening(false);
      if (e.error === "no-speech") {
        setError("Didn't catch that — try again.");
      } else if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        setError("Microphone access was blocked. Allow it in your browser settings.");
      } else {
        setError("Voice search hit a snag. Please try again.");
      }
    };
    recognition.onend = () => setListening(false);
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      onResult?.(transcript);
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [SpeechRecognition, supported, lang, onResult]);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
    setListening(false);
  }, []);

  return { supported, listening, error, start, stop };
}
