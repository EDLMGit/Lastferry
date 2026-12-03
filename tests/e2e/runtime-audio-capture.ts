import type { Page } from '@playwright/test';

type Capture = {
  stream?: MediaStream;
  stop?: () => Promise<string>;
};
type AudioWindow = Window & { __reviewAudio?: Capture };

/** Mirror only the game's native speaker connection. Keep its original graph, gain and clock. */
export async function listenToGameAudio(page: Page) {
  await page.addInitScript(() => {
    const capture = ((window as AudioWindow).__reviewAudio = {} as Capture);
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (this: AudioNode, ...args: unknown[]) {
      const result = Reflect.apply(connect, this, args);
      if (
        args[0] === this.context.destination &&
        this.context instanceof AudioContext &&
        !capture.stream
      ) {
        const mirror = this.context.createMediaStreamDestination();
        Reflect.apply(connect, this, [mirror]);
        capture.stream = mirror.stream;
      }
      return result;
    } as typeof connect;
  });
}

export async function beginGameSound(page: Page) {
  return page.evaluate(async () => {
    const capture = (window as AudioWindow).__reviewAudio;
    if (!capture?.stream) throw new Error('Production audio has not yet reached the speakers');
    const recorder = new MediaRecorder(capture.stream, { mimeType: 'audio/webm;codecs=opus' });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (event) => chunks.push(event.data);
    capture.stop = () =>
      new Promise((resolve) => {
        recorder.onstop = async () => {
          const bytes = new Uint8Array(await new Blob(chunks).arrayBuffer());
          let binary = '';
          for (let i = 0; i < bytes.length; i += 8192)
            binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
          resolve(btoa(binary));
        };
        recorder.stop();
      });
    const start = Date.now() / 1000;
    recorder.start();
    return start;
  });
}

export async function endGameSound(page: Page) {
  return Buffer.from(
    await page.evaluate(() => (window as AudioWindow).__reviewAudio!.stop!()),
    'base64',
  );
}
