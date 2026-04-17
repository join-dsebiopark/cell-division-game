export const layoutTokens = {
  breakpoints: {
    tabletMax: 1100,
  },
  page: {
    maxWidth: 1280,
    paddingX: 24,
    paddingY: 18,
    gap: 18,
  },
  hero: {
    minHeight: 148,
    mascotSizeDesktop: 132,
    mascotSizeTablet: 112,
    gap: 18,
  },
  panel: {
    radius: 28,
    padding: 18,
    gap: 16,
  },
  sidebar: {
    widthDesktop: 340,
    widthTablet: 300,
  },
  controls: {
    buttonMinWidth: 92,
    buttonHeight: 46,
    chipHeight: 40,
  },
  text: {
    heroTitle: 'clamp(34px, 4vw, 56px)',
    sectionTitle: 'clamp(24px, 2.6vw, 34px)',
    cardTitle: 'clamp(20px, 2.1vw, 30px)',
    body: 'clamp(15px, 1.35vw, 18px)',
    meta: 'clamp(13px, 1.1vw, 15px)',
  },
};

export function getPageMode(width) {
  if (typeof width !== 'number') return 'desktop';
  return width <= layoutTokens.breakpoints.tabletMax ? 'tablet' : 'desktop';
}
