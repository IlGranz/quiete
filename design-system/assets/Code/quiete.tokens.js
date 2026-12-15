// Quiete — design tokens (generated from tokens.json; do not edit by hand).
// Works in React Native and plain JS. Each app picks ONE theme:
//   import { quiete } from './quiete.tokens';
//   const c = quiete.themes.recipes;            // or gymYellow / gymBlue / health
//   <View style={{ backgroundColor: c.bg, padding: quiete.space[4], borderRadius: quiete.radius.lg }} />
// Easing for Reanimated: Easing.bezier(...quiete.easing.soft)
// Clay shadows: each theme has shadowClay, shadowClaySm, shadowClayAccent, shadowClayPressed, shadowFloat
// as CSS box-shadow strings (inset included). Pass them to the boxShadow style prop
// (React Native 0.76+, New Architecture) or to style.boxShadow on the web.
// Font: load Manrope (expo-google-fonts/manrope) and map weights to its font files if needed.
export const quiete = {
  "themes": {
    "recipes": {
      "bg": "#f5f1e8",
      "surface": "#fffcf6",
      "surfaceRaised": "#ffffff",
      "surfaceSunken": "#ece6d9",
      "line": "#e2dbcc",
      "lineField": "#d6d2ca",
      "lineStrong": "#847b6b",
      "ink": "#26231e",
      "inkMuted": "#655e53",
      "inkFaint": "#a39b8d",
      "accent": "#4f6b45",
      "onAccent": "#fffcf6",
      "accentInk": "#46603d",
      "accentSoft": "#e3eadb",
      "tintWarm": "#f5dccb",
      "tintCool": "#d9e6ea",
      "focus": "#46603d",
      "success": "#36703f",
      "warning": "#805d20",
      "danger": "#a8402a",
      "scrim": "rgba(38, 35, 30, 0.32)",
      "shadowClay": "0 10px 24px rgba(92, 72, 40, 0.14), 0 2px 4px rgba(92, 72, 40, 0.06), inset 0 2px 3px rgba(255, 255, 255, 0.9), inset 0 -6px 12px rgba(120, 95, 60, 0.12)",
      "shadowClaySm": "0 4px 10px rgba(92, 72, 40, 0.12), inset 0 1px 2px rgba(255, 255, 255, 0.9), inset 0 -3px 6px rgba(120, 95, 60, 0.1)",
      "shadowClayLift": "0 8px 16px rgba(92, 72, 40, 0.24), 0 2px 4px rgba(92, 72, 40, 0.14), inset 0 2px 2px rgba(255, 255, 255, 0.95), inset 0 -4px 7px rgba(120, 95, 60, 0.16)",
      "shadowClayAccent": "0 10px 20px rgba(79, 107, 69, 0.3), inset 0 2px 3px rgba(255, 255, 255, 0.35), inset 0 -5px 8px rgba(30, 45, 25, 0.35)",
      "shadowClayPressed": "inset 0 3px 8px rgba(92, 72, 40, 0.18), inset 0 -1px 2px rgba(255, 255, 255, 0.7)",
      "shadowFloat": "0 2px 6px rgba(92, 72, 40, 0.06), 0 18px 48px rgba(92, 72, 40, 0.16)"
    },
    "gymYellow": {
      "bg": "#0c0c0d",
      "surface": "#161618",
      "surfaceRaised": "#202023",
      "surfaceSunken": "#111113",
      "line": "#2a2a2e",
      "lineField": "#2f2f2f",
      "lineStrong": "#6a6a72",
      "ink": "#f3f2ee",
      "inkMuted": "#a3a29c",
      "inkFaint": "#6a6a66",
      "accent": "#f0cf4c",
      "onAccent": "#141210",
      "accentInk": "#f0cf4c",
      "accentSoft": "#2b2611",
      "tintWarm": "#2c2019",
      "tintCool": "#18232a",
      "focus": "#f0cf4c",
      "success": "#5fd08a",
      "warning": "#f1aa42",
      "danger": "#f48375",
      "scrim": "rgba(0, 0, 0, 0.6)",
      "shadowClay": "0 12px 28px rgba(0, 0, 0, 0.55), inset 0 1px 2px rgba(255, 255, 255, 0.1), inset 0 -6px 12px rgba(0, 0, 0, 0.45)",
      "shadowClaySm": "0 6px 14px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.1), inset 0 -3px 6px rgba(0, 0, 0, 0.4)",
      "shadowClayLift": "0 9px 18px rgba(0, 0, 0, 0.75), 0 2px 4px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.3), inset 0 -3px 5px rgba(0, 0, 0, 0.35)",
      "shadowClayAccent": "0 10px 24px rgba(240, 207, 76, 0.2), inset 0 2px 3px rgba(255, 255, 255, 0.55), inset 0 -5px 8px rgba(140, 100, 0, 0.35)",
      "shadowClayPressed": "inset 0 3px 8px rgba(0, 0, 0, 0.6), inset 0 -1px 2px rgba(255, 255, 255, 0.06)",
      "shadowFloat": "0 12px 40px rgba(0, 0, 0, 0.6)"
    },
    "gymBlue": {
      "bg": "#0a0c0e",
      "surface": "#14171a",
      "surfaceRaised": "#1d2125",
      "surfaceSunken": "#0f1113",
      "line": "#262b30",
      "lineField": "#2c2f31",
      "lineStrong": "#66707a",
      "ink": "#eef2f5",
      "inkMuted": "#9aa3ab",
      "inkFaint": "#636b73",
      "accent": "#78c2f5",
      "onAccent": "#071521",
      "accentInk": "#88caf6",
      "accentSoft": "#10243a",
      "tintWarm": "#2a2019",
      "tintCool": "#122433",
      "focus": "#78c2f5",
      "success": "#5fd08a",
      "warning": "#f2b54a",
      "danger": "#f48375",
      "scrim": "rgba(0, 0, 0, 0.6)",
      "shadowClay": "0 12px 28px rgba(0, 0, 0, 0.55), inset 0 1px 2px rgba(220, 240, 255, 0.1), inset 0 -6px 12px rgba(0, 0, 0, 0.45)",
      "shadowClaySm": "0 6px 14px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(220, 240, 255, 0.1), inset 0 -3px 6px rgba(0, 0, 0, 0.4)",
      "shadowClayLift": "0 9px 18px rgba(0, 0, 0, 0.75), 0 2px 4px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(220, 240, 255, 0.3), inset 0 -3px 5px rgba(0, 0, 0, 0.35)",
      "shadowClayAccent": "0 10px 24px rgba(120, 194, 245, 0.2), inset 0 2px 3px rgba(255, 255, 255, 0.5), inset 0 -5px 8px rgba(20, 80, 140, 0.35)",
      "shadowClayPressed": "inset 0 3px 8px rgba(0, 0, 0, 0.6), inset 0 -1px 2px rgba(220, 240, 255, 0.06)",
      "shadowFloat": "0 12px 40px rgba(0, 0, 0, 0.6)"
    },
    "health": {
      "bg": "#0d1514",
      "surface": "#1b2d2b",
      "surfaceRaised": "#233937",
      "surfaceSunken": "#091110",
      "line": "#2d4340",
      "lineField": "#37504d",
      "lineStrong": "#6d8a85",
      "ink": "#e6efed",
      "inkMuted": "#a9bdb9",
      "inkFaint": "#5f716e",
      "accent": "#4fd1c0",
      "onAccent": "#0d1514",
      "accentInk": "#6fe0d0",
      "accentSoft": "#1f4540",
      "tintWarm": "#32263a",
      "tintCool": "#173549",
      "focus": "#4fd1c0",
      "success": "#6fe3a0",
      "warning": "#f0c565",
      "danger": "#f59a8e",
      "scrim": "rgba(0, 0, 0, 0.6)",
      "shadowClay": "0 12px 28px rgba(0, 0, 0, 0.55), inset 0 1px 2px rgba(220, 255, 250, 0.08), inset 0 -6px 12px rgba(0, 0, 0, 0.45)",
      "shadowClaySm": "0 6px 14px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(220, 255, 250, 0.08), inset 0 -3px 6px rgba(0, 0, 0, 0.4)",
      "shadowClayLift": "0 9px 18px rgba(0, 0, 0, 0.75), 0 2px 4px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(220, 255, 250, 0.28), inset 0 -3px 5px rgba(0, 0, 0, 0.35)",
      "shadowClayAccent": "0 10px 24px rgba(79, 209, 192, 0.3), inset 0 2px 3px rgba(255, 255, 255, 0.45), inset 0 -5px 8px rgba(10, 90, 80, 0.4)",
      "shadowClayPressed": "inset 0 3px 8px rgba(0, 0, 0, 0.6), inset 0 -1px 2px rgba(220, 255, 250, 0.06)",
      "shadowFloat": "0 12px 40px rgba(0, 0, 0, 0.6)"
    }
  },
  "palette": {
    "oat": "#f5f1e8",
    "sage": "#4f6b45",
    "clay": "#c4703f",
    "night": "#0c0c0d",
    "sun": "#f0cf4c",
    "sky": "#78c2f5"
  },
  "space": {
    "1": 4,
    "2": 8,
    "3": 12,
    "4": 16,
    "5": 24,
    "6": 32,
    "7": 48,
    "8": 64
  },
  "radius": {
    "sm": 8,
    "md": 12,
    "lg": 24,
    "xl": 32,
    "full": 999
  },
  "border": {
    "control": 1.5
  },
  "duration": {
    "instant": 100,
    "quick": 180,
    "letter": 260,
    "base": 320,
    "slow": 520,
    "gentle": 900,
    "stagger": 45
  },
  "easing": {
    "soft": [
      0.22,
      1,
      0.36,
      1
    ],
    "glide": [
      0.65,
      0,
      0.35,
      1
    ],
    "settle": [
      0.34,
      1.4,
      0.64,
      1
    ],
    "exit": [
      0.55,
      0,
      0.75,
      0.2
    ],
    "sheet": [
      0.32,
      0.72,
      0,
      1
    ],
    "fluid": [
      0.4,
      0,
      0.2,
      1
    ]
  },
  "type": {
    "display": {
      "fontFamily": "Manrope",
      "fontSize": 40,
      "lineHeight": 44,
      "fontWeight": "700",
      "letterSpacing": -0.8
    },
    "title1": {
      "fontFamily": "Manrope",
      "fontSize": 28,
      "lineHeight": 34,
      "fontWeight": "700",
      "letterSpacing": -0.42
    },
    "title2": {
      "fontFamily": "Manrope",
      "fontSize": 22,
      "lineHeight": 28,
      "fontWeight": "600",
      "letterSpacing": -0.22
    },
    "headline": {
      "fontFamily": "Manrope",
      "fontSize": 17,
      "lineHeight": 24,
      "fontWeight": "600"
    },
    "body": {
      "fontFamily": "Manrope",
      "fontSize": 16,
      "lineHeight": 24,
      "fontWeight": "400"
    },
    "callout": {
      "fontFamily": "Manrope",
      "fontSize": 15,
      "lineHeight": 22,
      "fontWeight": "500"
    },
    "caption": {
      "fontFamily": "Manrope",
      "fontSize": 13,
      "lineHeight": 18,
      "fontWeight": "500"
    },
    "label": {
      "fontFamily": "Manrope",
      "fontSize": 12,
      "lineHeight": 16,
      "fontWeight": "700",
      "letterSpacing": 0.72,
      "textTransform": "uppercase"
    },
    "numberXl": {
      "fontFamily": "Manrope",
      "fontSize": 56,
      "lineHeight": 56,
      "fontWeight": "800",
      "letterSpacing": -1.68,
      "fontVariant": [
        "tabular-nums"
      ]
    },
    "numberMd": {
      "fontFamily": "Manrope",
      "fontSize": 24,
      "lineHeight": 28,
      "fontWeight": "700",
      "letterSpacing": -0.24,
      "fontVariant": [
        "tabular-nums"
      ]
    }
  }
};
export default quiete;
