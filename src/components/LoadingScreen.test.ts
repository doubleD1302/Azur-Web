import { describe, expect, it } from 'vitest';
import { computeLoadingTarget, describeLoadingStage } from './LoadingScreen';

describe('LoadingScreen progress model', () => {
  it('starts at 14% when nothing is ready yet', () => {
    expect(
      computeLoadingTarget({ fontsReady: false, heroArtReady: false, dataReady: false })
    ).toBe(14);
  });

  it('accumulates deterministically up to 100% across fonts, hero keyart, and GitHub sync', () => {
    expect(
      computeLoadingTarget({ fontsReady: true, heroArtReady: false, dataReady: false })
    ).toBe(36);
    expect(
      computeLoadingTarget({ fontsReady: true, heroArtReady: true, dataReady: false })
    ).toBe(68);
    expect(
      computeLoadingTarget({ fontsReady: true, heroArtReady: true, dataReady: true })
    ).toBe(100);
  });

  it('returns clear Vietnamese stage descriptions', () => {
    expect(
      describeLoadingStage({ fontsReady: false, heroArtReady: true, dataReady: false })
    ).toContain('phông chữ');
    expect(
      describeLoadingStage({ fontsReady: true, heroArtReady: true, dataReady: false })
    ).toContain('GitHub');
    expect(
      describeLoadingStage({ fontsReady: true, heroArtReady: true, dataReady: true })
    ).toBe('Sẵn sàng');
  });
});
