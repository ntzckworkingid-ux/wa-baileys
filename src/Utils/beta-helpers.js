import { USyncQuery, USyncUser, USyncUsernameProtocol } from '../WAUSync/index.js';
import { isLidUser, isPnUser, jidNormalizedUser } from '../WABinary/index.js';

export const bindBetaHelpers = (sock) => {
    // 1. Cache internal ringan untuk mapping LID <-> Nomor WA (PN)
    const lidToPn = new Map();
    const pnToLid = new Map();

    const saveMapping = (lid, pn) => {
        if (!lid || !pn) return;
        const cleanLid = jidNormalizedUser(lid);
        const cleanPn = jidNormalizedUser(pn);
        if (isLidUser(cleanLid) && isPnUser(cleanPn)) {
            lidToPn.set(cleanLid, cleanPn);
            pnToLid.set(cleanPn, cleanLid);
        }
    };

    // Tangkap otomatis mapping LID <-> PN setiap ada kontak/pesan masuk
    sock.ev.on('contacts.upsert', (contacts) => {
        for (const c of contacts) {
            if (c.id && c.lid) saveMapping(c.lid, c.id);
        }
    });

    sock.ev.on('contacts.update', (updates) => {
        for (const c of updates) {
            if (c.id && c.lid) saveMapping(c.lid, c.id);
        }
    });

    // Method praktis untuk script bot: ubah LID jadi nomor biasa (atau sebaliknya)
    sock.resolveLidToPn = (jid) => {
        if (!jid) return null;
        const clean = jidNormalizedUser(jid);
        if (isPnUser(clean)) return clean;
        return lidToPn.get(clean) || null;
    };

    sock.resolvePnToLid = (jid) => {
        if (!jid) return null;
        const clean = jidNormalizedUser(jid);
        if (isLidUser(clean)) return clean;
        return pnToLid.get(clean) || null;
    };

    // 2. Wrapper praktis untuk fitur WA Beta: Cek / Resolve Username
    sock.resolveUsername = async (username) => {
        const clean = String(username || '').replace(/^@/, '').trim();
        if (!clean) throw new Error('Username tidak boleh kosong');

        const query = new USyncQuery()
            .withProtocol(new USyncUsernameProtocol())
            .withUser(new USyncUser().withId(`${clean}@lid`));

        const result = await sock.executeUSyncQuery(query);
        return result?.list?.[0] || null;
    };
};