import OBR from "@owlbear-rodeo/sdk";

const CHANNEL = "com.codex.estalos.sfx";

OBR.onReady(() => {
  OBR.broadcast.onMessage(CHANNEL, async ({ data }) => {
    if (data?.type !== "play" || typeof data.url !== "string") return;
    const audio = new Audio(data.url);
    audio.preload = "auto";
    try {
      await audio.play();
    } catch {
      OBR.notification.show("O navegador bloqueou o áudio. Abra o painel Estalos e permita a reprodução de som.");
    }
  });
});
