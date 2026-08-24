import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';

export type SoundKey = 'dice-roll' | 'coin-flip';

const SOURCES: Record<SoundKey, number> = {
  'dice-roll': require('../../assets/sounds/dice-roll.wav'),
  'coin-flip': require('../../assets/sounds/coin-flip.wav'),
};

class SoundManagerImpl {
  private enabled = true;
  private players: Partial<Record<SoundKey, AudioPlayer>> = {};
  private ready = false;

  private ensurePlayers() {
    if (this.ready) return;
    this.ready = true;
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: false }).catch(() => {});
    (Object.keys(SOURCES) as SoundKey[]).forEach((key) => {
      try {
        this.players[key] = createAudioPlayer(SOURCES[key]);
      } catch {
        // ignore players that fail to load on unsupported platforms (e.g. web without audio)
      }
    });
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  async playSound(key: SoundKey) {
    if (!this.enabled) return;
    this.ensurePlayers();
    const player = this.players[key];
    if (!player) return;
    try {
      await player.seekTo(0);
      player.play();
    } catch {
      // playback failures should never crash the UI
    }
  }
}

export const SoundManager = new SoundManagerImpl();
