import { execFileSync } from 'node:child_process';
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const out = process.argv[2] ?? 'reviews/gameplay-clarity/later';
const raw = process.env.CLARITY_LATER_CAPTURE ?? '.cache/clarity-later-capture';
execFileSync(process.execPath,['reviews/arrival-bubble/encode-recording.mjs',join(raw,'390x844')],{stdio:['ignore','ignore','inherit']});
const media=JSON.parse(readFileSync(join(raw,'MEDIA.json'),'utf8'));
media.video='wait-bridge-tide.mp4';
media.source='Uncut Lantern Reach gameplay from the resting action choices through Wait, Undo, the Signal Quay passage, opening the winch, the first tide rise and its Undo and re-sail.';
media.servedFiles=JSON.parse(readFileSync(join(out,'run.json'),'utf8')).servedFiles;
copyFileSync(join(raw,'390x844','arrival.mp4'),join(out,media.video));
writeFileSync(join(out,'media.json'),JSON.stringify(media,null,2)+'\n');
console.log(media.video, media.sha256, media.durationSeconds+'s', media.sourceFrameCount+' compositor frames');
