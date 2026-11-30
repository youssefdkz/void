
"use strict";

window.VenomAI = (() => {
  let generator = null;
  let loading = false;

  const MODEL = "onnx-community/SmolLM2-360M-Instruct-ONNX";

  async function initialize(onStatus = () => {}) {
    if (generator) return true;
    if (loading) throw new Error("النموذج正在 التحميل بالفعل");

    loading = true;

    try {
      onStatus("جاري تحميل محرك الذكاء الاصطناعي...");

      const { pipeline, env } = await import(
        "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3"
      );

      env.allowLocalModels = false;
      env.useBrowserCache = true;

      onStatus("جاري تنزيل النموذج لأول مرة...");

      generator = await pipeline(
        "text-generation",
        MODEL,
        {
          device: "wasm",
          dtype: "q4",
          progress_callback: (progress) => {
            if (progress.status === "progress") {
              const percent = Math.round(progress.progress || 0);
              onStatus("تحميل النموذج: " + percent + "%");
            }
          }
        }
      );

      onStatus("VENOM AI جاهز!");
      return true;

    } catch (error) {
      generator = null;
      console.error(error);
      throw new Error("تعذر تحميل النموذج: " + error.message);

    } finally {
      loading = false;
    }
  }

  async function generate(message, onStatus = () => {}) {
    if (!generator) {
      await initialize(onStatus);
    }

    onStatus("VENOM AI بيفكر...");

    const result = await generator(
      [
        {
          role: "system",
          content: "أنت VENOM AI، مساعد ذكي تتحدث باللغة العربية المصرية بوضوح وتساعد المستخدم بأمان."
        },
        {
          role: "user",
          content: message
        }
      ],
      {
        max_new_tokens: 180,
        temperature: 0.7,
        do_sample: true
      }
    );

    const output = result[0].generated_text;
    const answer = Array.isArray(output)
      ? output[output.length - 1].content
      : output;

    onStatus("تم");
    return answer;
  }

  return {
    initialize,
    generate,
    isReady: () => generator !== null
  };
})();
