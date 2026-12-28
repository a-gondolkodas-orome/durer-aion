/// The admin page's palette, which the team dialog and the confirmation dialog
/// share so the one opened over the other reads as part of it.
export const BORDER = '#e6e0c8';
export const DIVIDER = '#efe9d4';
export const MUTED = '#5f6368';
export const DIALOG_BACKGROUND = '#fffdf5';
export const FOOTER_BACKGROUND = '#fbf9f1';
export const DANGER = '#c62828';
export const DANGER_BORDER = '#f1c4c4';
export const DANGER_DIVIDER = '#f6dada';

/// The corners of what holds content: a card, a table's frame, a dialog.
export const CARD_RADIUS = '12px';
/// The corners of a control, and of a box inside a card. AdminPage.tsx gives
/// MUI's own controls the same.
export const CONTROL_RADIUS = '8px';
export const CARD_PADDING = { xs: '16px', md: '24px' } as const;

/// A page's or a tab's content, its side margins being AdminPage.tsx's.
export const pageSx = { paddingY: '16px', gap: '20px' } as const;

export const cardSx = { backgroundColor: '#fff', border: `1px solid ${BORDER}`, borderRadius: CARD_RADIUS } as const;
/// A box inside a card, or inside a dialog.
export const insetSx = { border: `1px solid ${BORDER}`, borderRadius: CONTROL_RADIUS } as const;

/// The three sizes of heading, by what they head: the page, a part of it, a card.
export const pageTitleSx = { margin: 0, fontSize: '24px', fontWeight: 600 } as const;
export const sectionTitleSx = { margin: 0, fontSize: '20px', fontWeight: 600 } as const;
export const cardTitleSx = { margin: 0, fontSize: '18px', fontWeight: 600 } as const;
