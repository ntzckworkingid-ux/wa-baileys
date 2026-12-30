/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
import { Boom } from '@hapi/boom';
import { getStream, toBuffer } from '../messages-media.js';
import { mediaInput } from '../media-input.js';
import { AUDIO_MIMETYPES, isIsoBmff, isOggOpus } from '../media-sniff.js';
import { AUDIO_BITRATE, MAX_AUDIO_INPUT_BYTES } from '../media-constants.js';
import { runFfmpeg } from './ffmpeg.js';

export const prepareAudio = async (audio, audioOptions, options) => {
    const { stream } = await getStream(mediaInput(audio), options.options);
    const source = await toBuffer(stream, { maxBytes: MAX_AUDIO_INPUT_BYTES });
    if (!source.length) {
        throw new Boom('audio sticker audio is empty', { statusCode: 400 });
    }
    if (isOggOpus(source)) {
        audioOptions.mimetype = 'audio/ogg; codecs=opus';
        return { media: source, audioOptions };
    }
    if (isIsoBmff(source)) {
        if (!AUDIO_MIMETYPES.has(audioOptions.mimetype?.toLowerCase()) || audioOptions.mimetype === 'audio/ogg; codecs=opus') {
            audioOptions.mimetype = 'audio/mp4';
        }
        return { media: source, audioOptions };
    }
    const media = await runFfmpeg(source, options, [
        '-vn',
        '-c:a', 'libopus',
        '-b:a', AUDIO_BITRATE,
        '-f', 'ogg'
    ], 'ffmpeg produced empty ogg/opus audio');
    audioOptions.mimetype = 'audio/ogg; codecs=opus';
    return { media, audioOptions };
};
