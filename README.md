> **Credits:** fork/combo dari [Elaina Baileys](https://github.com/rexxzyid/elaina-baileys) oleh **RexxHayanasi** (`@rexxhayanasidev/elaina-baileys`) dan Baileys oleh **WhiskeySockets** (MIT). Detail lengkap di [NOTICE.md](./NOTICE.md) dan [LICENSE](./LICENSE).

<div align="center">

# Baileys

**A lightweight WhatsApp Web API library for Node.js**

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)![npm](https://img.shields.io/badge/npm-CB3837?style=for-the-badge&logo=npm&logoColor=white)![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)



Made by **NotZack**

</div>

---

## What is Baileys?

Baileys is a WebSocket-based library that lets you interact with WhatsApp Web without a browser. It connects as a linked device, so you can build bots, automation tools, and integrations in Node.js.


## Features

- Send and receive text, images, video, audio, documents, and stickers
- Group, community, and channel (newsletter) management
- Pairing code and QR login
- Multi-device support
- Written in TypeScript, with full type definitions
- Custom startup banner

## Tech Stack

| Language / Runtime | Purpose |
| --- | --- |
| TypeScript | Main source code |
| JavaScript | Compiled output (ESM) |
| Node.js | Runtime environment |

## Installation

```sh
npm install @ntzckid/baileys
## Update (combo Elaina Baileys 1.5.1)

- Dasar fitur Elaina digabung: WAProto terbaru, tema chat, view-once, sticker audio, varian media, username mapping, MEX jobs, modul VoIP baru (`@ntzckid/baileys/voip`), serta perbaikan memori dan sesi.
- Tetap dari notZack: banner, `Rubby`/`MB`, `addHtml`, VoIP lama.
- `autoFollow` channel ada di `src/custom.js` (matikan dengan `autoFollow: false`).
- Tes: `npm test` (209 tes).
