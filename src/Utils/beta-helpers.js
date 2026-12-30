import { USyncQuery, USyncUser, USyncUsernameProtocol } from '../WAUSync/index.js';
import { isLidUser, isPnUser, jidNormalizedUser } from '../WABinary/index.js';

const MAX_CACHE_ENTRIES = 10000;

const normalizeResolvedLid = (val) => {
    if (typeof val !== 'string' || !val.trim()) return null;
    const withDomain = val.includes('@') ? val : `${val}@lid`;
    const clean = jidNormalizedUser(withDomain);
    return isLidUser(clean) ? clean : null;
};

const normalizeResolvedPn = (val) => {
    if (typeof val !== 'string' || !val.trim()) return null;
    const withDomain = val.includes('@') ? val : `${val}@s.whatsapp.net`;
    const clean = jidNormalizedUser(withDomain);
    return isPnUser(clean) ? clean : null;
};

export const bindBetaHelpers = (sock) => {
    const lidToPn = new Map();
    const pnToLid = new Map();

    const saveMapping = (lid, pn) => {
        const cleanLid = normalizeResolvedLid(lid);
        const cleanPn = normalizeResolvedPn(pn);
        if (!cleanLid || !cleanPn) return;

        if (lidToPn.size >= MAX_CACHE_ENTRIES && !lidToPn.has(cleanLid)) {
            const oldestLid = lidToPn.keys().next().value;
            const oldestPn = lidToPn.get(oldestLid);
            lidToPn.delete(oldestLid);
            if (oldestPn) pnToLid.delete(oldestPn);
        }

        const prevPn = lidToPn.get(cleanLid);
        if (prevPn && prevPn !== cleanPn) pnToLid.delete(prevPn);
        const prevLid = pnToLid.get(cleanPn);
        if (prevLid && prevLid !== cleanLid) lidToPn.delete(prevLid);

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

    sock.resolveLidToPn = async (jid) => {
        if (typeof jid !== 'string' || !jid.trim()) return null;
        const clean = jidNormalizedUser(jid);
        if (isPnUser(clean)) return clean;
        if (!isLidUser(clean)) return null;

        const cached = lidToPn.get(clean);
        if (cached) return cached;

        const lidMapping = sock?.signalRepository?.lidMapping;
        if (typeof lidMapping?.getPNForLID === 'function') {
            try {
                const rawPn = await lidMapping.getPNForLID(clean);
                const resolvedPn = normalizeResolvedPn(rawPn);
                if (resolvedPn) {
                    saveMapping(clean, resolvedPn);
                    return resolvedPn;
                }
            } catch {
                return null;
            }
        }
        return null;
    };

    sock.resolvePnToLid = async (jid) => {
        if (typeof jid !== 'string' || !jid.trim()) return null;
        const clean = jidNormalizedUser(jid);
        if (isLidUser(clean)) return clean;
        if (!isPnUser(clean)) return null;

        const cached = pnToLid.get(clean);
        if (cached) return cached;

        const lidMapping = sock?.signalRepository?.lidMapping;
        if (typeof lidMapping?.getLIDForPN === 'function') {
            try {
                const rawLid = await lidMapping.getLIDForPN(clean);
                const resolvedLid = normalizeResolvedLid(rawLid);
                if (resolvedLid) {
                    saveMapping(resolvedLid, clean);
                    return resolvedLid;
                }
            } catch {
                return null;
            }
        }
        return null;
    };

    sock.resolveUsername = async (username) => {
        if (typeof username !== 'string') {
            throw new Error('Username harus berupa string');
        }
        const clean = username
            .normalize('NFKC')
            .replace(/[\u0000-\u001F\u007F]|\p{Cf}/gu, '')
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