// The look of the boxes that are web pages over the game, the same as that of the boxes drawn in it (widgets.ts).

const EDGE = '#101c44';

/** The rules for the box `box` and the buttons in it. `yes` is the button most players want, in gold. */
export const boxLook = (box: string, yes: string): string => `
${box} { background: #fffdf0; border: 3px solid ${EDGE}; border-radius: 6px; box-shadow: 0 0 0 5px #3f86ee, 0 0 0 8px ${EDGE}, 6px 6px 0 8px ${EDGE}; }
${box} button { position: relative; isolation: isolate; border: 0; background: none; color: #17264f; margin-left: 5px; margin-right: 5px; }
${box} button::before { content: ''; position: absolute; inset: 0; z-index: -1; background: #fffdf0; border: 3px solid ${EDGE}; border-radius: 5px;
  box-shadow: inset 0 -3px 0 #d5dcf2, 3px 3px 0 ${EDGE}; transform: skewX(-11deg); }
${box} button${yes}::before { background: #ffd21f; box-shadow: inset 0 -3px 0 #f0a818, 3px 3px 0 ${EDGE}; }
${box} button:not(:disabled):hover::before, ${box} button:focus-visible::before { background: #ffe88a; }
${box} button:focus-visible { outline: none; }
${box} :is(input, textarea, select):focus { outline: 3px solid #ffd21f; border-color: ${EDGE}; }
`;
