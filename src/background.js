import OBR from "@owlbear-rodeo/sdk";

const CHANNEL = "com.codex.estalos.sfx";

OBR.onReady(() => {
  OBR.broadcast.onMessage(CHANNEL, async ({ data, connectionId }) => {
    if (data?.type !== "play" || typeof data.url !== "string") return;
    const localRole = await OBR.player.getRole();
    const localConnectionId = await OBR.player.getConnectionId();
    const isLocalGM = localRole === "GM" && connectionId === localConnectionId;
    const party = await OBR.party.getPlayers();
    const gm = party.find((player) => player.role === "GM");
    if (!isLocalGM && gm?.connectionId !== connectionId) return;
    const audio = new Audio(data.url);
    audio.preload = "auto";
    try {
      await audio.play();
    } catch {
      OBR.notification.show("O navegador bloqueou o áudio. Abra o painel Estalos e permita a reprodução de som.");
    }
  });
});
