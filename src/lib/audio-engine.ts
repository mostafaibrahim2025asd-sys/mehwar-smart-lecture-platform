export interface AudioRecorderController {
  start: () => Promise<void>;
  stop: () => Promise<{ blob: Blob; url: string }>;
  getLevel: () => number;
  isSupported: boolean;
}

export function createAudioRecorder(): AudioRecorderController {
  let mediaRecorder: MediaRecorder | null = null;
  let audioContext: AudioContext | null = null;
  let analyser: AnalyserNode | null = null;
  let stream: MediaStream | null = null;
  let chunks: Blob[] = [];

  const isSupported =
    typeof window !== "undefined" &&
    typeof navigator !== "undefined" &&
    !!navigator.mediaDevices?.getUserMedia;

  return {
    isSupported,
    async start() {
      if (!isSupported) {
        throw new Error("المتصفح لا يدعم تسجيل الصوت المباشر");
      }
      chunks = [];
      // Enable built-in noise suppression & echo cancellation for lecture halls
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          noiseSuppression: true,
          echoCancellation: true,
          autoGainControl: true,
        },
      });

      audioContext = new AudioContext();
      const source = audioContext.createMediaStreamSource(stream);
      analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      mediaRecorder = new MediaRecorder(stream);
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      mediaRecorder.start(1000);
    },

    async stop() {
      return new Promise((resolve, reject) => {
        if (!mediaRecorder) {
          reject(new Error("لا يوجد تسجيل نشط"));
          return;
        }
        mediaRecorder.onstop = () => {
          const blob = new Blob(chunks, { type: "audio/webm" });
          const url = URL.createObjectURL(blob);
          stream?.getTracks().forEach((t) => t.stop());
          audioContext?.close();
          resolve({ blob, url });
        };
        mediaRecorder.stop();
      });
    },

    getLevel() {
      if (!analyser) return 0;
      const data = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(data);
      const avg = data.reduce((a, b) => a + b, 0) / data.length;
      return Math.min(100, Math.round((avg / 128) * 100));
    },
  };
}
