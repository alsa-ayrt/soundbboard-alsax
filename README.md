# Estalos — efeitos sonoros para Owlbear Rodeo

Extensão simples para adicionar efeitos por link compartilhado do Dropbox e dispará-los para a sala.

## Rodar localmente

1. Instale Node.js 20 ou mais recente.
2. Rode `npm install` e `npm run dev`.
3. No perfil do Owlbear Rodeo, adicione `http://localhost:5173/manifest.json` como extensão.
4. Ative a extensão na sala. Para ouvir os disparos, cada participante precisa entrar na sala com a extensão ativada.

## Publicar na Vercel

Importe este repositório na Vercel. O comando de build é `npm run build` e a pasta de saída é `dist`. Depois, adicione `https://SEU-DOMINIO/manifest.json` às extensões do perfil do Owlbear Rodeo e ative-a na sala.

## Uso

No Dropbox, crie um link compartilhado acessível a qualquer pessoa com o link. Abra a ação **Estalos** no Owlbear, informe um nome e cole o link. A lista é compartilhada na sala; somente o mestre vê e gerencia os efeitos e pode usar o botão ▶ para tocar para todos os participantes conectados que têm a extensão habilitada. Os jogadores veem apenas “Soundboard do mestre”.

O mestre também pode ajustar o volume no próprio dispositivo e usar **Parar todos** para interromper os efeitos que estiverem tocando na sala. O slider é individual: cada participante regula os efeitos somente no próprio dispositivo, e a preferência fica salva naquele navegador.

O áudio é carregado diretamente do Dropbox pelo navegador de cada participante. A extensão usa metadados da sala para a lista e o broadcast do Owlbear para disparos; não há servidor de áudio próprio.

## Limitações

- Cada navegador precisa permitir reprodução de áudio para que os sons remotos toquem.
- O Dropbox deve permitir acesso público ao arquivo e servir o áudio em formato aceito pelo navegador (por exemplo MP3, WAV ou OGG).
- Os links e nomes ficam nos metadados compartilhados da sala do Owlbear.
