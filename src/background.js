import OBR from "@owlbear-rodeo/sdk";

const CHANNEL = "com.codex.estalos.sfx";
const LOCAL_VOLUME_KEY = "com.codex.estalos.local-volume";
const activeAudios = new Set();
function readLocalVolume() {
  const storedValue = localStorage.getItem(LOCAL_VOLUME_KEY);
  const stored = Number(storedValue);
  return storedValue !== null && Number.isFinite(stored)
    ? Math.max(0, Math.min(1, stored))
    : 0.8;
}

let volume = readLocalVolume();

window.addEventListener("storage", (event) => {
  if (event.key !== LOCAL_VOLUME_KEY) return;
  volume = readLocalVolume();
  for (const audio of activeAudios) audio.volume = volume;
});

async function isGMConnection(connectionId) {
    const localRole = await OBR.player.getRole();
    const localConnectionId = await OBR.player.getConnectionId();
    if (localRole === "GM" && connectionId === localConnectionId) return true;
    const party = await OBR.party.getPlayers();
    return party.some((player) => player.role === "GM" && player.connectionId === connectionId);
}

OBR.onReady(async () => {
  volume = readLocalVolume();

  OBR.broadcast.onMessage(CHANNEL, async ({ data, connectionId }) => {
    if (!(await isGMConnection(connectionId))) return;

    if (data?.type === "stop") {
      for (const audio of activeAudios) {
        audio.pause();
        audio.currentTime = 0;
      }
      activeAudios.clear();
      return;
    }

    if (data?.type !== "play" || typeof data.url !== "string") return;
    const audio = new Audio(data.url);
    audio.preload = "auto";
    audio.volume = volume;
    activeAudios.add(audio);
    const cleanUp = () => activeAudios.delete(audio);
    audio.addEventListener("ended", cleanUp, { once: true });
    audio.addEventListener("error", cleanUp, { once: true });
    try {
      await audio.play();
    } catch {
      cleanUp();
      OBR.notification.show("O navegador bloqueou o áudio. Abra o painel Estalos e permita a reprodução de som.");
    }
  });
});
