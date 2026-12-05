import {execFileSync,spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';

const dir='.cache/clarity-early-capture/780x320';
const out='reviews/gameplay-clarity/journey';
const capture=JSON.parse(readFileSync(join(dir,'holding-return-recording.json')));
const {audio,audioStartEpochMs,viewport}=capture;
// CDP can deliver a later composite before an older JPEG finishes encoding.
// The compositor's timestamp describes when it was displayed.
const frames=[...capture.frames].sort((a,b)=>a.timestamp-b.timestamp);
if(viewport.width!==780||viewport.height!==320||frames.length<15)throw Error('Missing native phone frames');
const list=['ffconcat version 1.0'];
frames.forEach((f,i)=>{
  list.push("file '"+resolve(f.path).replaceAll('\\','/').replaceAll("'", "'\\''")+"'",'option framerate 1000');
  if(i<frames.length-1){
    const gap=frames[i+1].timestamp-f.timestamp;
    if(!(gap>0))throw Error('Inspect display timestamps');
    list.push('duration '+gap.toFixed(6));
  }
});
const source=join(dir,'native.ffconcat');
writeFileSync(source,list.join('\n')+'\n');
const offset=frames[0].timestamp-audioStartEpochMs/1000;
if(Math.abs(offset)>8)throw Error('Inspect audio alignment');
const clip='holding-home-to-another-bell.mp4';
const file=join(out,clip);
execFileSync('ffmpeg',['-nostdin','-y','-v','error','-f','concat','-safe','0','-i',source,
  ...(offset>0?['-ss',offset.toFixed(6)]:[]),'-i',audio,
  ...(offset<0?['-af','adelay='+Math.round(-offset*1000)+':all=1']:[]),
  '-map','0:v:0','-map','1:a:0','-c:v','libx264','-threads','3','-preset','fast','-crf','20','-pix_fmt','yuv420p',
  '-fps_mode','vfr','-c:a','aac','-b:a','112k','-movflags','+faststart',file]);
const {streams,format}=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_streams','-show_format','-of','json',file]));
const v=streams.find(s=>s.codec_type==='video'),a=streams.find(s=>s.codec_type==='audio');
if(v.width!==780||v.height!==320||Number(v.nb_read_frames)!==frames.length||a.codec_name!=='aac')throw Error('Unexpected encoded streams');
execFileSync('ffmpeg',['-nostdin','-v','error','-xerror','-i',file,'-f','null','-']);
const stats=spawnSync('ffmpeg',['-nostdin','-i',file,'-vn','-af','volumedetect','-f','null','-'],{encoding:'utf8'});
const max=Number(stats.stderr.match(/max_volume: ([-.\d]+) dB/)[1]);
if(!(max>-60&&max<=0))throw Error('Unexpected recorded audio');
const receipt={clip,description:'Uncut final sail and redelivery at Holding Pier, Rue’s illustrated reward and the accepted story Another bell',
  viewport,sourceFrames:frames.length,durationSeconds:Number(format.duration),displaySpanSeconds:frames.at(-1).timestamp-frames[0].timestamp,
  video:v.codec_name,audio:a.codec_name,
  peakDbfs:max,audioOffsetSeconds:offset,source:'Chromium displayed frames at their original timestamps and the runtime Web Audio mix',
  sha256:createHash('sha256').update(readFileSync(file)).digest('hex'),
  servedAssets:JSON.parse(readFileSync(join(out,'after/780x320/journey.json'))).assets};
writeFileSync(join(out,'media.json'),JSON.stringify(receipt,null,2)+'\n');
console.log(receipt);
