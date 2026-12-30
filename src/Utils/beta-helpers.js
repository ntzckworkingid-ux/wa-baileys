import { USyncQuery, USyncUser, USyncUsernameProtocol } from '../WAUSync/index.js';
import { isLidUser, isPnUser, jidNormalizedUser } from '../WABinary/index.js';

const MAX_CACHE_ENTRIES = 10000;

export const bindBetaHelpers = (sock) => {
    const lidToPn = new Map();
    const pnToLid = new Map();

    const saveMapping = (lid, pn) => {
        if (typeof lid !== 'string' || typeof pn !== 'string') return;
        const cleanLid = jidNormalizedUser(lid);
        const cleanPn = jidNormalizedUser(pn);
        if (!isLidUser(cleanLid) || !isPnUser(cleanPn)) return;

        if (lidToPn.size >= MAX_CACHE_ENTRIES && !lidToPn.has(cleanLid)) {
            const oldestLid = lidToPn.keys().next().value;
            const oldestPn = lidToPn.get(oldestLid);
            lidToPn.delete(oldestLid);
            if (oldestPn) pnToLid.delete(oldestPn);
        }

        lidToPn.set(cleanLid, cleanPn);
        pnToLid.set(cleanPn, cleanLid);
    };

    if (sock?.ev?.on) {
        sock.ev.on('contacts.upsert', (contacts) => {
            if (!Array.isArray(contacts)) return;
            for (const c of contacts) {
                if (c?.id && c?.lid) saveMapping(c.lid, c.id);
            }
        });

        sock.ev.on('contacts.update', (updates) => {
            if (!Array.isArray(updates)) return;
            for (const c of updates) {
                if (c?.id && c?.lid) saveMapping(c.lid, c.id);
            }
        });
    }

    sock.resolveLidToPn = (jid) => {
        if (typeof jid !== 'string' || !jid.trim()) return null;
        const clean = jidNormalizedUser(jid);
        if (isPnUser(clean)) return clean;
        return lidToPn.get(clean) || null;
    };

    sock.resolvePnToLid = (jid) => {
        if (typeof jid !== 'string' || !jid.trim()) return null;
        const clean = jidNormalizedUser(jid);
        if (isLidUser(clean)) return clean;
        return pnToLid.get(clean) || null;
    };

    sock.resolveUsername = async (username) => {
        if (typeof username !== 'string') {
            throw new Error('Username harus berupa string');
        }
        const clean = username
            .normalize('NFKC')
            .replace(/[\u0000-\u001F\u007F\u200B-\u200F\u202A-\u202E\uFEFF]/g, '')
            .replace(/^@+/, '')
            .trim();

        if (!clean || /\s/.test(clean)) {
            throw new Error('Username tidak valid atau kosong');
        }

        if (typeof sock.executeUSyncQuery !== 'function') {
            throw new Error('Socket tidak mendukung executeUSyncQuery');
        }

        const query = new USyncQuery();
        if (typeof query.withUsernameProtocol === 'function') {
            query.withUsernameProtocol();
        } else {
            if (!Array.isArray(query.protocols)) query.protocols = [];
            query.protocols.push(new USyncUsernameProtocol());
        }

        const user = new USyncUser();
        if (typeof user.withUsername === 'function') {
            user.withUsername(clean);
        } else {
            user.withId(`${clean}@lid`);
        }

        query.withUser(user);

        const result = await sock.executeUSyncQuery(query);
        return result?.list?.[0] || null;
    };
};