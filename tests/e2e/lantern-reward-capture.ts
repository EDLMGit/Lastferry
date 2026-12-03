import { expect, type Page } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { beginGameSound, endGameSound } from './runtime-audio-capture';

const output = process.env.LANTERN_REWARDS_PLAY_DIR;

export function receipt(name: string, value: unknown) {
  if (!output) return;
  mkdirSync(output, { recursive: true });
  writeFileSync(join(output, name + '.json'), JSON.stringify(value, null, 2) + '\n');
}

export async function picture(page: Page, name: string) {
  if (!output) return;
  mkdirSync(output, { recursive: true });
  await page.screenshot({ path: join(output, name + '.jpg'), quality: 91 });
}

// Chrome sends JPEG frames. The start-of-frame segment records the encoded
// dimensions even when the compositor still has a frame from before rotation.
function jpegSize(bytes: Buffer) {
  for (let i = 2; i + 8 < bytes.length && bytes[i] === 0xff;) {
    while (bytes[i] === 0xff) i++;
    const marker = bytes[i++];
    if (marker === 0xda || marker === 0xd9) break;
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker))
      return { width: bytes.readUInt16BE(i + 5), height: bytes.readUInt16BE(i + 3) };
    i += bytes.readUInt16BE(i);
  }
  throw new Error('Missing JPEG frame dimensions');
}

/** Chromium's displayed frames and their original wall-clock intervals. */
export async function film(page: Page, name: string, action: () => Promise<void>, options: { output?: string; sound?: boolean } = {}) {
  const output = options.output ?? process.env.LANTERN_REWARDS_PLAY_DIR;
  if (!output) return action();
  const cache = resolve('.cache/lantern-sail');
  mkdirSync(cache, { recursive: true });
  const raw = mkdtempSync(join(cache, 'frames-'));
  const cdp = await page.context().newCDPSession(page);
  const frames: { name: string; seconds: number }[] = [];
  let latestFrameAt = performance.now();
  const size = page.viewportSize()!;
  const staleSizes: string[] = [];
  await expect.poll(() => page.evaluate(() => ({ width: innerWidth, height: innerHeight }))).toEqual(size);
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  const still = await page.screenshot({ scale: 'css', type: 'png' });
  expect([still.readUInt32BE(16), still.readUInt32BE(20)]).toEqual([size.width, size.height]);
  cdp.on('Page.screencastFrame', frame => {
    void cdp.send('Page.screencastFrameAck', { sessionId: frame.sessionId }).catch(() => {});
    const bytes = Buffer.from(frame.data, 'base64');
    const actual = jpegSize(bytes);
    if (actual.width !== size.width || actual.height !== size.height) {
      staleSizes.push(actual.width + 'x' + actual.height);
      return;
    }
    const name = 'frame-' + String(frames.length).padStart(4, '0') + '.jpg';
    frames.push({ name, seconds: frame.metadata.timestamp! });
    latestFrameAt = performance.now();
    writeFileSync(join(raw, name), bytes);
  });
  try {
    const audioStart = options.sound ? await beginGameSound(page) : null;
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, everyNthFrame: 1,
      maxWidth: size.width, maxHeight: size.height });
    await expect.poll(() => frames.length, { message: 'Wait for the requested native screencast dimensions' }).toBeGreaterThan(0);
    await page.waitForTimeout(300);
    await action();
    await page.waitForTimeout(650);
    await cdp.send('Page.stopScreencast');
    let tailSeconds = Math.max(1 / 24, (performance.now() - latestFrameAt) / 1000);
    if (options.sound) {
      // Replacing a WebGL surface may stop CDP screencast notifications. Acquire the actual
      // final composite after the new world has rendered and retain its observed dwell time.
      const displayed = await page.screenshot({ scale:'css', type:'jpeg', quality:92 });
      expect(jpegSize(displayed)).toEqual(size);
      writeFileSync(join(raw,'last-displayed.jpg'),displayed);
      frames.push({name:'last-displayed.jpg',seconds:Date.now()/1000});
      await page.waitForTimeout(1200);
      tailSeconds=Date.now()/1000-frames.at(-1)!.seconds;
    }
    if (audioStart !== null) writeFileSync(join(raw, 'game.webm'), await endGameSound(page));
    expect(frames.length).toBeGreaterThan(3);
    const list = frames.map((frame, i) => {
      const duration = i + 1 < frames.length ? frames[i + 1].seconds - frame.seconds : tailSeconds;
      return "file '" + frame.name + "'\nduration " + Math.max(.001, duration).toFixed(5);
    });
    list.push("file '" + frames.at(-1)!.name + "'");
    writeFileSync(join(raw, 'frames.txt'), list.join('\n') + '\n');
    mkdirSync(output, { recursive: true });
    const file = resolve(output, name + '.mp4');
    const trim = audioStart === null ? 0 : frames[0].seconds - audioStart;
    const audio = audioStart === null ? [] : ['-i','game.webm','-af',
      trim >= 0 ? 'atrim=start='+trim.toFixed(5)+',asetpts=PTS-STARTPTS,apad' : 'adelay='+Math.round(-trim*1000)+':all=1,apad',
      '-map','0:v:0','-map','1:a:0','-c:a','aac','-b:a','112k','-shortest'];
    const seconds=frames.at(-1)!.seconds-frames[0].seconds+tailSeconds;
    let input=['-f','concat','-safe','0','-i','frames.txt'];
    if(options.sound){
      // A sequence of 24 Hz display samples avoids duration rounding at each JPEG boundary.
      // Repeated samples use the original frame without interpolation or time scaling.
      expect(seconds).toBeGreaterThan(0);
      expect(seconds).toBeLessThan(180);
      let frame=0;
      for(let tick=0;tick<Math.ceil(seconds*24);tick++){
        const now=frames[0].seconds+tick/24;
        while(frame+1<frames.length && frames[frame+1].seconds<=now) frame++;
        copyFileSync(join(raw,frames[frame].name),join(raw,'tick-'+String(tick).padStart(6,'0')+'.jpg'));
      }
      input=['-framerate','24','-i','tick-%06d.jpg'];
    }
    execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...input,
      ...audio, '-vf', 'fps=24,setsar=1', ...(audioStart === null ? ['-an'] : []),
      '-c:v', 'libx264', '-crf', '19', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', file], { cwd: raw });
    const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0',
      '-show_entries', 'stream=width,height,sample_aspect_ratio,display_aspect_ratio', '-of', 'json', file], { encoding: 'utf8' })).streams[0];
    expect(probe).toMatchObject({ ...size, sample_aspect_ratio: '1:1' });
    return { frames: frames.length, seconds: +(frames.at(-1)!.seconds - frames[0].seconds + tailSeconds).toFixed(3),
      encoded: probe, discardedSizes: [...new Set(staleSizes)], discardedFrames: staleSizes.length };
  } finally {
    await cdp.detach();
    rmSync(raw, { recursive: true, force: true });
  }
}
