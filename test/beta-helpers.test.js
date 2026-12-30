import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { bindBetaHelpers } from '../src/Utils/beta-helpers.js';

test('beta-helpers attaches methods and resolves LID <-> PN mapping', () => {
    const sock = { ev: new EventEmitter(), executeUSyncQuery: async () => ({ list: [] }) };
    bindBetaHelpers(sock);

    assert.equal(typeof sock.resolveLidToPn, 'function');
    assert.equal(typeof sock.resolvePnToLid, 'function');
    assert.equal(typeof sock.resolveUsername, 'function');

    sock.ev.emit('contacts.upsert', [
        { id: '6281234567890@s.whatsapp.net', lid: '12345678901234@lid' }
    ]);

    assert.equal(sock.resolveLidToPn('12345678901234@lid'), '6281234567890@s.whatsapp.net');
    assert.equal(sock.resolvePnToLid('6281234567890@s.whatsapp.net'), '12345678901234@lid');
    assert.equal(sock.resolveLidToPn(''), null);
    assert.equal(sock.resolveLidToPn(null), null);
});

test('beta-helpers resolveUsername builds USyncQuery without withProtocol error', async () => {
    let capturedQuery = null;
    const sock = {
        ev: new EventEmitter(),
        executeUSyncQuery: async (query) => {
            capturedQuery = query;
            return { list: [{ id: '12345@lid', username: 'notzack' }] };
        }
    };
    bindBetaHelpers(sock);

    const res = await sock.resolveUsername('@notzack');
    assert.ok(capturedQuery);
    assert.ok(Array.isArray(capturedQuery.protocols) && capturedQuery.protocols.length > 0);
    assert.equal(res.username, 'notzack');

    await assert.rejects(() => sock.resolveUsername('   '), /tidak valid/i);
    await assert.rejects(() => sock.resolveUsername(12345), /string/i);
});