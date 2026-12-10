# Design system

OpenPack Studio uses a calm production-tool visual language: warm white surfaces, dark ink, restrained green for primary actions and positive status, kraft tones for board, and blue/red semantic line styles for folds/cuts. Meaning never depends on color alone; line types also use stroke patterns and labels.

## Layout and density

- App bar: compact, persistent, and limited to global actions.
- Project rail: 312 px on desktop with three task tabs and large numeric inputs.
- Canvas: fills all remaining width and height, with controls overlaid at the edges.
- Inputs: minimum 42 px target height; units stay adjacent to values.
- Responsive desktop targets: 1440 × 900, 1920 × 1080, and 2048 × 1280.

## Interaction rules

- Primary actions use filled green; secondary actions use quiet bordered surfaces.
- Disabled future exports are labelled Coming soon.
- Selection uses a visible outline plus handles, not color alone.
- Save and structure states include words and an icon/dot.
- Motion is functional: fold playback, direct manipulation, and short disclosure transitions. Screenshot tests disable animation.
