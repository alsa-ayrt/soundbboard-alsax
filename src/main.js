import OBR from "@owlbear-rodeo/sdk";
import "./style.css";

const CHANNEL = "com.codex.estalos.sfx";
const ROOM_KEY = "com.codex.estalos";
const form = document.querySelector("#sound-form");
const gmView = document.querySelector("#gm-view");
const playerView = document.querySelector("#player-view");
const list = document.querySelector("#sound-list");
const empty = document.querySelector("#empty-state");
const count = document.querySelector("#sound-count");
const status = document.querySelector("#status");
let sounds = [];
let ready = false;
let isGM = false;

function toPlayableDropboxUrl(value) {
  const url = new URL(value.trim());
  if (!["dropbox.com", "www.dropbox.com", "dl.dropboxusercontent.com"].includes(url.hostname)) {
    throw new Error("Use um link compartilhado do Dropbox.");
  }
  if (url.hostname !== "dl.dropboxusercontent.com") {
    url.hostname = "www.dropbox.com";
    url.searchParams.delete("dl");
    url.searchParams.set("raw", "1");
  }
  return url.toString();
}

function say(message, error = false) {
  status.textContent = message;
  status.classList.toggle("error", error);
  window.clearTimeout(say.timeout);
  say.timeout = window.setTimeout(() => (status.textContent = ""), 4200);
}

function render() {
  count.textContent = String(sounds.length);
  empty.hidden = sounds.length > 0;
  list.replaceChildren();

  for (const sound of sounds) {
    const row = document.createElement("article");
    row.className = "sound-row";
    const icon = document.createElement("span");
    icon.className = "sound-icon";
    icon.textContent = "♪";
    const name = document.createElement("span");
    name.className = "sound-name";
    name.textContent = sound.name;
    const play = document.createElement("button");
    play.className = "play-button";
    play.type = "button";
    play.title = `Tocar ${sound.name} para a sala`;
    play.setAttribute("aria-label", `Tocar ${sound.name} para a sala`);
    play.innerHTML = '<span aria-hidden="true">▶</span>';
    play.hidden = !isGM;
    play.addEventListener("click", async () => {
      if (!isGM) return;
      play.disabled = true;
      try {
        await OBR.broadcast.sendMessage(CHANNEL, { type: "play", url: sound.url, id: crypto.randomUUID() }, { destination: "ALL" });
        say(`“${sound.name}” disparado para a sala.`);
      } catch {
        say("Não foi possível enviar o som. Confira se a sala está conectada.", true);
      } finally {
        window.setTimeout(() => (play.disabled = false), 450);
      }
    });
    const remove = document.createElement("button");
    remove.className = "remove-button";
    remove.type = "button";
    remove.title = `Remover ${sound.name}`;
    remove.setAttribute("aria-label", `Remover ${sound.name}`);
    remove.textContent = "×";
    remove.hidden = !isGM;
    remove.addEventListener("click", () => {
      if (isGM) void saveSounds(sounds.filter((item) => item.id !== sound.id));
    });
    row.append(icon, name, play, remove);
    list.append(row);
  }
}

async function saveSounds(next) {
  if (!isGM) return;
  sounds = next;
  render();
  if (ready) await OBR.room.setMetadata({ [ROOM_KEY]: sounds });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!isGM) return;
  const data = new FormData(form);
  try {
    const url = toPlayableDropboxUrl(String(data.get("url")));
    const name = String(data.get("name")).trim();
    if (!name) return;
    await saveSounds([{ id: crypto.randomUUID(), name, url }, ...sounds]);
    form.reset();
    say("Efeito adicionado à lista da sala.");
  } catch (error) {
    say(error instanceof TypeError ? "Cole um link válido do Dropbox." : error.message, true);
  }
});

OBR.onReady(async () => {
  ready = true;
  isGM = (await OBR.player.getRole()) === "GM";
  gmView.hidden = !isGM;
  playerView.hidden = isGM;
  if (isGM) {
    const metadata = await OBR.room.getMetadata();
    sounds = Array.isArray(metadata[ROOM_KEY]) ? metadata[ROOM_KEY] : [];
    render();
    OBR.room.onMetadataChange((next) => {
      const roomSounds = next[ROOM_KEY];
      sounds = Array.isArray(roomSounds) ? roomSounds : [];
      render();
    });
  }
});
