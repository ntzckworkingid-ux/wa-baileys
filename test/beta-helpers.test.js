import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { bindBetaHelpers } from '../src/Utils/beta-helpers.js';

test('beta-helpers resolves LID <-> PN from event cache and lidMapping fallback', async () => {
    const sock = {
        ev: new EventEmitter(),
        signalRepository: {
            lidMapping: {
                getLIDForPN: async (pn) => (pn === '62881022223777@s.whatsapp.net' ? '99887766554433@lid' : null),
                getPNForLID: async (lid) => (lid === '99887766554433@lid' ? '62881022223777@s.whatsapp.net' : null)
            }
        },
        executeUSyncQuery: async () => ({ list: [] })
    };
    bindBetaHelpers(sock);

    sock.ev.emit('contacts.upsert', [
        { id: '6281234567890@s.whatsapp.net', lid: '12345678901234@lid' }
    ]);

    assert.equal(await sock.resolveLidToPn('12345678901234@lid'), '6281234567890@s.whatsapp.net');
    assert.equal(await sock.resolvePnToLid('6281234567890@s.whatsapp.net'), '12345678901234@lid');

    assert.equal(await sock.resolvePnToLid('62881022223777@s.whatsapp.net'), '99887766554433@lid');
    assert.equal(await sock.resolveLidToPn('99887766554433@lid'), '62881022223777@s.whatsapp.net');

    assert.equal(await sock.resolveLidToPn('120363000000000000@g.us'), null);
    assert.equal(await sock.resolvePnToLid('120363000000000000@g.us'), null);
    assert.equal(await sock.resolveLidToPn(''), null);
    assert.equal(await sock.resolveLidToPn(null), null);
});

test('beta-helpers resolveUsername builds USyncQuery and sanitizes input', async () => {
    let capturedQuery = null;
    const sock = {
        ev: new EventEmitter(),
        executeUSyncQuery: async (query) => {
            capturedQuery = query;
            return { list: [{ id: '12345@lid', username: 'notzack' }] };
        }
    };
    bindBetaHelpers(sock);

    const res = await sock.resolveUsername('@not\u200Bzack');
    assert.ok(capturedQuery);
    assert.ok(Array.isArray(capturedQuery.protocols) && capturedQuery.protocols.length > 0);
    assert.equal(res.username, 'notzack');

    await assert.rejects(() => sock.resolveUsername('   '), /tidak valid/i);
    await assert.rejects(() => sock.resolveUsername(12345), /string/i);
});