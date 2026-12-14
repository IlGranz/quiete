// Generates quiete.css, quiete.tokens.js and quiete_theme.dart from tokens.json.
const fs = require('fs');
const path = require('path');
// Usage: node scripts/generate-code.js [design-system dir]
const proj = process.argv[2] || path.join(__dirname, '..', 'design-system');
const out = path.join(proj, 'assets', 'Code');
fs.mkdirSync(out, { recursive: true });
const T = JSON.parse(fs.readFileSync(path.join(proj, 'tokens.json'), 'utf8'));
const themes = T.color.themes.map(t => t.id);
const val = (tok, th) => (typeof tok.value === 'string' ? tok.value : (tok.value[th] ?? tok.value[themes[0]]));
const semantic = T.color.tokens.filter(t => !t.name.startsWith('palette-'));
const palette = T.color.tokens.filter(t => t.name.startsWith('palette-'));
const fam = k => T[k].tokens;
const camel = s => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
const px = v => parseFloat(v);
const ms = v => parseFloat(v);
const bez = v => v.slice(v.indexOf('(') + 1, v.indexOf(')')).split(',').map(Number);

// ---------- CSS ----------
let css = `/* Quiete — design tokens (generated from tokens.json; do not edit by hand).
   Usage: <html data-theme="recipes"> (or gym-yellow, gym-blue, health).
   Each app sets ONE theme and never changes it. Pair with bundle.css for components. */
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap');

:root {
`;
for (const t of palette) css += `  --${t.name}: ${val(t, themes[0])};\n`;
css += `  --font-sans: ${T.type.families.sans};\n`;
for (const k of ['spacing', 'radius', 'border', 'duration', 'easing']) for (const t of fam(k)) css += `  --${t.name}: ${t.value};\n`;
css += `}\n`;
for (const th of themes) {
  css += `\n${th === themes[0] ? ':root, ' : ''}[data-theme="${th}"] {\n`;
  for (const t of semantic) css += `  --${t.name}: ${val(t, th)};\n`;
  for (const t of fam('shadow')) css += `  --${t.name}: ${val(t, th)};\n`;
  css += `}\n`;
}
css += `\n/* Type styles */\n`;
for (const g of T.type.groups) for (const s of g.styles) {
  css += `.q-${s.name} { font-family: var(--font-sans); font-size: ${s.fontSize}; line-height: ${s.lineHeight}; font-weight: ${s.fontWeight};${s.letterSpacing ? ` letter-spacing: ${s.letterSpacing};` : ''}${g.name === 'Numbers' ? ' font-variant-numeric: tabular-nums;' : ''}${s.name === 'label' ? ' text-transform: uppercase;' : ''} }\n`;
}
fs.writeFileSync(path.join(out, 'quiete.css'), css);

// ---------- JS (React Native / web JS) ----------
const js = {
  themes: Object.fromEntries(themes.map(th => [th, Object.fromEntries([
    ...semantic.map(t => [camel(t.name), val(t, th)]),
    ...fam('shadow').map(t => [camel(t.name), val(t, th)]),
  ])])),
  palette: Object.fromEntries(palette.map(t => [camel(t.name.replace('palette-', '')), val(t, themes[0])])),
  space: Object.fromEntries(fam('spacing').map(t => [t.name.replace('space-', ''), px(t.value)])),
  radius: Object.fromEntries(fam('radius').map(t => [t.name.replace('radius-', ''), px(t.value)])),
  border: Object.fromEntries(fam('border').map(t => [camel(t.name.replace('border-', '')), px(t.value)])),
  duration: Object.fromEntries(fam('duration').map(t => [camel(t.name.replace('dur-', '')), ms(t.value)])),
  easing: Object.fromEntries(fam('easing').map(t => [camel(t.name.replace('ease-', '')), bez(t.value)])),
  type: Object.fromEntries(T.type.groups.flatMap(g => g.styles.map(s => [camel(s.name), {
    fontFamily: 'Manrope', fontSize: px(s.fontSize), lineHeight: px(s.lineHeight), fontWeight: String(s.fontWeight),
    ...(s.letterSpacing ? { letterSpacing: +(parseFloat(s.letterSpacing) * px(s.fontSize)).toFixed(2) } : {}),
    ...(g.name === 'Numbers' ? { fontVariant: ['tabular-nums'] } : {}),
    ...(s.name === 'label' ? { textTransform: 'uppercase' } : {}),
  }]))),
};
let jsOut = `// Quiete — design tokens (generated from tokens.json; do not edit by hand).
// Works in React Native and plain JS. Each app picks ONE theme:
//   import { quiete } from './quiete.tokens';
//   const c = quiete.themes.recipes;            // or gymYellow / gymBlue / health
//   <View style={{ backgroundColor: c.bg, padding: quiete.space[4], borderRadius: quiete.radius.lg }} />
// Easing for Reanimated: Easing.bezier(...quiete.easing.soft)
// Clay shadows: each theme has shadowClay, shadowClaySm, shadowClayAccent, shadowClayPressed, shadowFloat
// as CSS box-shadow strings (inset included). Pass them to the boxShadow style prop
// (React Native 0.76+, New Architecture) or to style.boxShadow on the web.
// Font: load Manrope (expo-google-fonts/manrope) and map weights to its font files if needed.
export const quiete = ${JSON.stringify({ ...js, themes: Object.fromEntries(Object.entries(js.themes).map(([k, v]) => [camel(k), v])) }, null, 2)};
export default quiete;
`;
fs.writeFileSync(path.join(out, 'quiete.tokens.js'), jsOut);

// ---------- Dart (Flutter) ----------
const dColor = v => {
  if (v.startsWith('#')) return `Color(0xFF${v.slice(1).toUpperCase()})`;
  const [r, g, b, a] = v.match(/[\d.]+/g).map(Number);
  return `Color.fromRGBO(${r}, ${g}, ${b}, ${a})`;
};
const splitTop = str => { const out = []; let d = 0, cur = ''; for (const ch of str) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && d === 0) { out.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim()) out.push(cur.trim()); return out; };
const parseShadow = str => splitTop(str).map(part => {
  const inset = /\binset\b/.test(part);
  const color = part.match(/(rgba?\([^)]*\)|#[0-9a-fA-F]{3,8})/)[0];
  const nums = part.replace(color, '').replace('inset', '').trim().split(/\s+/).map(v => parseFloat(v));
  const [x, y, blur = 0, spread = 0] = nums;
  return { inset, color, x, y, blur, spread };
});
const scaleAlpha = (c, k) => { const m = c.match(/[\d.]+/g).map(Number); return `rgba(${m[0]}, ${m[1]}, ${m[2]}, ${+(((m[3] ?? 1) * k).toFixed(3))})`; };
const dShadows = str => '[' + parseShadow(str).filter(p => !p.inset).map(p => `BoxShadow(color: ${dColor(p.color)}, offset: Offset(${p.x}, ${p.y}), blurRadius: ${p.blur}${p.spread ? `, spreadRadius: ${p.spread}` : ''})`).join(', ') + ']';
const shadowTok = n => T.shadow.tokens.find(t => t.name === n);
const insetColor = (n, th, wantTop) => { const p = parseShadow(val(shadowTok(n), th)).filter(q => q.inset && (wantTop ? q.y > 0 : q.y < 0))[0]; return p ? p.color : 'rgba(0, 0, 0, 0)'; };
const fields = semantic.map(t => camel(t.name));
const enumName = th => camel(th);
let dart = `// Quiete — Flutter theme (generated from tokens.json; do not edit by hand).
// Dependencies: google_fonts.
// Usage:
//   MaterialApp(theme: QTheme.build(QAppTheme.recipes), ...)
//   final c = Theme.of(context).extension<QColors>()!;   // c.accent, c.inkMuted, ...
//   AnimatedOpacity(duration: QDur.slow, curve: QCurves.soft, ...)
// Each app picks ONE QAppTheme and never switches it.
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

enum QAppTheme { ${themes.map(enumName).join(', ')} }

/// Semantic colors. Same names in every app; values come from the app's theme.
@immutable
class QColors extends ThemeExtension<QColors> {
  const QColors({
${fields.map(f => `    required this.${f},`).join('\n')}
  });

${semantic.map(t => `  /// ${t.usage.replace(/`/g, '')}\n  final Color ${camel(t.name)};`).join('\n')}

${themes.map(th => `  static const ${enumName(th)} = QColors(
${semantic.map(t => `    ${camel(t.name)}: ${dColor(val(t, th))},`).join('\n')}
  );`).join('\n\n')}

  @override
  QColors copyWith({${fields.map(f => `Color? ${f}`).join(', ')}}) => QColors(
${fields.map(f => `        ${f}: ${f} ?? this.${f},`).join('\n')}
      );

  @override
  QColors lerp(ThemeExtension<QColors>? other, double t) {
    if (other is! QColors) return this;
    return QColors(
${fields.map(f => `      ${f}: Color.lerp(${f}, other.${f}, t)!,`).join('\n')}
    );
  }
}

/// Brand palette for graphics, app icons and brand material. Screens use QColors.
abstract final class QPalette {
${palette.map(t => `  static const ${camel(t.name.replace('palette-', ''))} = ${dColor(val(t, themes[0]))};`).join('\n')}
}

abstract final class QSpace {
${fam('spacing').map(t => `  static const double s${t.name.replace('space-', '')} = ${px(t.value)};`).join('\n')}
}

abstract final class QRadius {
${fam('radius').map(t => `  static const double ${t.name.replace('radius-', '')} = ${px(t.value)};`).join('\n')}
}

abstract final class QDur {
${fam('duration').map(t => `  static const ${camel(t.name.replace('dur-', ''))} = Duration(milliseconds: ${ms(t.value)});`).join('\n')}
}

abstract final class QCurves {
${fam('easing').map(t => `  static const ${camel(t.name.replace('ease-', ''))} = Cubic(${bez(t.value).join(', ')});`).join('\n')}
}

/// Clay shadows. Flutter has no inset BoxShadow: the outer shadows come from the tokens,
/// and the inner light/shade is painted as a soft vertical gradient by [QClay].
@immutable
class QShadows extends ThemeExtension<QShadows> {
  const QShadows({
    required this.clay,
    required this.claySm,
    required this.clayAccent,
    required this.float,
    required this.highlight,
    required this.shade,
    required this.pressedShade,
  });

  final List<BoxShadow> clay;
  final List<BoxShadow> claySm;
  final List<BoxShadow> clayAccent;
  final List<BoxShadow> float;
  /// Inner light at the top of a raised clay object.
  final Color highlight;
  /// Inner shade at the bottom of a raised clay object.
  final Color shade;
  /// Inner shade at the top of a pressed (sunken) clay object.
  final Color pressedShade;

${themes.map(th => `  static const ${enumName(th)} = QShadows(
    clay: ${dShadows(val(shadowTok('shadow-clay'), th))},
    claySm: ${dShadows(val(shadowTok('shadow-clay-sm'), th))},
    clayAccent: ${dShadows(val(shadowTok('shadow-clay-accent'), th))},
    float: ${dShadows(val(shadowTok('shadow-float'), th))},
    highlight: ${dColor(scaleAlpha(insetColor('shadow-clay', th, true), 0.5))},
    shade: ${dColor(insetColor('shadow-clay', th, false))},
    pressedShade: ${dColor(insetColor('shadow-clay-pressed', th, true))},
  );`).join('\n\n')}

  @override
  QShadows copyWith() => this;

  @override
  QShadows lerp(ThemeExtension<QShadows>? other, double t) => (other is QShadows && t >= 0.5) ? other : this;
}

/// Text styles (color is applied by the theme).
abstract final class QText {
  static TextStyle _m(double size, double height, FontWeight w, [double spacing = 0, bool tabular = false]) =>
      GoogleFonts.manrope(
        fontSize: size,
        height: height / size,
        fontWeight: w,
        letterSpacing: spacing * size,
        fontFeatures: tabular ? const [FontFeature.tabularFigures()] : null,
      );

${T.type.groups.flatMap(g => g.styles.map(s => `  static TextStyle get ${camel(s.name)} => _m(${px(s.fontSize)}, ${px(s.lineHeight)}, FontWeight.w${s.fontWeight}${s.letterSpacing || g.name === 'Numbers' ? `, ${parseFloat(s.letterSpacing || '0')}` : ''}${g.name === 'Numbers' ? ', true' : ''});`)).join('\n')}
}

abstract final class QTheme {
  static QColors colors(QAppTheme t) => switch (t) {
${themes.map(th => `        QAppTheme.${enumName(th)} => QColors.${enumName(th)},`).join('\n')}
      };

  static QShadows shadows(QAppTheme t) => switch (t) {
${themes.map(th => `        QAppTheme.${enumName(th)} => QShadows.${enumName(th)},`).join('\n')}
      };

  static ThemeData build(QAppTheme t) {
    final c = colors(t);
    final dark = t != QAppTheme.recipes;
    final scheme = ColorScheme(
      brightness: dark ? Brightness.dark : Brightness.light,
      primary: c.accent,
      onPrimary: c.onAccent,
      secondary: c.accentInk,
      onSecondary: c.bg,
      secondaryContainer: c.accentSoft,
      onSecondaryContainer: c.ink,
      error: c.danger,
      onError: c.bg,
      surface: c.surface,
      onSurface: c.ink,
      onSurfaceVariant: c.inkMuted,
      surfaceContainerLowest: c.surfaceSunken,
      surfaceContainerHigh: c.surfaceRaised,
      outline: c.lineStrong,
      outlineVariant: c.line,
      scrim: c.scrim,
    );
    final text = TextTheme(
      displaySmall: QText.display,
      headlineMedium: QText.title1,
      titleLarge: QText.title2,
      titleMedium: QText.headline,
      bodyLarge: QText.body,
      bodyMedium: QText.body,
      labelLarge: QText.callout,
      bodySmall: QText.caption,
      labelSmall: QText.label,
    ).apply(bodyColor: c.ink, displayColor: c.ink);

    final pill = WidgetStatePropertyAll(
      RoundedRectangleBorder(borderRadius: BorderRadius.circular(QRadius.full)),
    );
    const btnSize = WidgetStatePropertyAll(Size(0, 52));
    const btnPad = WidgetStatePropertyAll(EdgeInsets.symmetric(horizontal: QSpace.s5));

    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      scaffoldBackgroundColor: c.bg,
      textTheme: text,
      extensions: [c, shadows(t)],
      splashFactory: NoSplash.splashFactory, // Quiete uses press-scale, not ripples
      cardTheme: CardThemeData(
        color: c.surface,
        elevation: 0,
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(QRadius.lg)),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: ButtonStyle(
          shape: pill, minimumSize: btnSize, padding: btnPad,
          backgroundColor: WidgetStatePropertyAll(c.accent),
          foregroundColor: WidgetStatePropertyAll(c.onAccent),
          textStyle: WidgetStatePropertyAll(QText.callout.copyWith(fontWeight: FontWeight.w600)),
        ),
      ),
      textButtonTheme: TextButtonThemeData(
        style: ButtonStyle(
          shape: pill, minimumSize: btnSize,
          foregroundColor: WidgetStatePropertyAll(c.accentInk),
          textStyle: WidgetStatePropertyAll(QText.callout.copyWith(fontWeight: FontWeight.w600)),
        ),
      ),
      // Text fields as in the "Pasti e spesa" app: transparent, 1.5px border that takes the
      // focus color. Use QField (quiete_widgets.dart) for the label that rises letter by letter.
      inputDecorationTheme: InputDecorationTheme(
        filled: false,
        isDense: true,
        hintStyle: QText.body.copyWith(color: c.inkMuted),
        helperStyle: QText.caption.copyWith(color: c.inkMuted, fontWeight: FontWeight.w400),
        errorStyle: QText.caption.copyWith(color: c.danger, fontWeight: FontWeight.w400),
        contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 11),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(QRadius.md),
          borderSide: BorderSide(color: c.lineField, width: 1.5),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(QRadius.md),
          borderSide: BorderSide(color: c.focus, width: 1.5),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(QRadius.md),
          borderSide: BorderSide(color: c.danger, width: 1.5),
        ),
        focusedErrorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(QRadius.md),
          borderSide: BorderSide(color: c.danger, width: 1.5),
        ),
      ),
      switchTheme: SwitchThemeData(
        thumbColor: WidgetStateProperty.resolveWith((s) => s.contains(WidgetState.selected) ? c.onAccent : c.inkMuted),
        trackColor: WidgetStateProperty.resolveWith((s) => s.contains(WidgetState.selected) ? c.accent : c.surfaceSunken),
        trackOutlineColor: WidgetStateProperty.resolveWith((s) => s.contains(WidgetState.selected) ? c.accent : c.lineStrong),
      ),
      bottomSheetTheme: BottomSheetThemeData(
        backgroundColor: c.surfaceRaised,
        shape: const RoundedRectangleBorder(
          borderRadius: BorderRadius.vertical(top: Radius.circular(QRadius.xl)),
        ),
      ),
      dividerTheme: DividerThemeData(color: c.line, thickness: 1, space: 1),
      pageTransitionsTheme: const PageTransitionsTheme(
        builders: {
          TargetPlatform.android: FadeUpwardsPageTransitionsBuilder(),
          TargetPlatform.iOS: CupertinoPageTransitionsBuilder(),
        },
      ),
    );
  }
}

/// "Press": squashes like clay while pressed (1.02 x 0.94) and springs back with a slight overshoot.
/// Pass [onPressedChanged] to also flip a [QClay] to its pressed look.
class QPressable extends StatefulWidget {
  const QPressable({super.key, required this.child, this.onTap, this.onPressedChanged});
  final Widget child;
  final VoidCallback? onTap;
  final ValueChanged<bool>? onPressedChanged;

  @override
  State<QPressable> createState() => _QPressableState();
}

class _QPressableState extends State<QPressable> {
  bool _down = false;

  @override
  Widget build(BuildContext context) {
    final reduce = MediaQuery.of(context).disableAnimations;
    void set(bool v) {
      setState(() => _down = v);
      widget.onPressedChanged?.call(v);
    }

    return GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTapDown: (_) => set(true),
      onTapCancel: () => set(false),
      onTapUp: (_) => set(false),
      onTap: widget.onTap,
      child: AnimatedContainer(
        duration: _down ? QDur.instant : QDur.base,
        curve: _down ? QCurves.soft : QCurves.settle,
        transformAlignment: Alignment.center,
        transform: _down && !reduce ? Matrix4.diagonal3Values(1.02, 0.94, 1) : Matrix4.identity(),
        child: widget.child,
      ),
    );
  }
}

/// A clay surface: outer clay shadow plus inner light on top and shade at the bottom.
/// [pressed] turns it into a sunken surface (no outer shadow, shade on top).
class QClay extends StatelessWidget {
  const QClay({
    super.key,
    required this.child,
    this.color,
    this.radius = QRadius.lg,
    this.padding = const EdgeInsets.symmetric(horizontal: QSpace.s5, vertical: QSpace.s4),
    this.small = false,
    this.accent = false,
    this.pressed = false,
  });

  final Widget child;
  /// Fill color; defaults to QColors.surface (use tintWarm, tintCool, accentSoft, accent...).
  final Color? color;
  final double radius;
  final EdgeInsetsGeometry padding;
  /// Use the smaller shadow (chips, small buttons, switch thumb).
  final bool small;
  /// Use the accent-colored shadow (objects filled with QColors.accent).
  final bool accent;
  final bool pressed;

  @override
  Widget build(BuildContext context) {
    final c = Theme.of(context).extension<QColors>()!;
    final s = Theme.of(context).extension<QShadows>()!;
    final base = color ?? c.surface;
    final gradient = pressed
        ? LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            stops: const [0, 0.35, 1],
            colors: [Color.alphaBlend(s.pressedShade, base), base, base],
          )
        : LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            stops: const [0, 0.12, 0.7, 1],
            colors: [Color.alphaBlend(s.highlight, base), base, base, Color.alphaBlend(s.shade, base)],
          );
    return AnimatedContainer(
      duration: QDur.base,
      curve: QCurves.soft,
      padding: padding,
      decoration: BoxDecoration(
        gradient: gradient,
        borderRadius: BorderRadius.circular(radius),
        boxShadow: pressed ? const [] : (accent ? s.clayAccent : (small ? s.claySm : s.clay)),
      ),
      child: child,
    );
  }
}

/// "Breath": fades in, rises 12px and un-blurs. Pass [index] for a staggered list (max 8 steps).
class QBreath extends StatefulWidget {
  const QBreath({super.key, required this.child, this.index = 0});
  final Widget child;
  final int index;

  @override
  State<QBreath> createState() => _QBreathState();
}

class _QBreathState extends State<QBreath> with SingleTickerProviderStateMixin {
  late final AnimationController _c = AnimationController(vsync: this, duration: QDur.slow);
  late final Animation<double> _t = CurvedAnimation(parent: _c, curve: QCurves.soft);

  @override
  void initState() {
    super.initState();
    Future.delayed(QDur.stagger * widget.index.clamp(0, 7), () {
      if (mounted) _c.forward();
    });
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final reduce = MediaQuery.of(context).disableAnimations;
    return AnimatedBuilder(
      animation: _t,
      child: widget.child,
      builder: (context, child) {
        final v = _t.value;
        if (reduce) return Opacity(opacity: v, child: child);
        final blur = (1 - v) * 6;
        return Opacity(
          opacity: v,
          child: Transform.translate(
            offset: Offset(0, (1 - v) * 12),
            child: blur > 0.01
                ? ImageFiltered(imageFilter: ImageFilter.blur(sigmaX: blur, sigmaY: blur), child: child)
                : child,
          ),
        );
      },
    );
  }
}
`;
dart = dart.replace("import 'package:flutter/material.dart';", "import 'dart:ui' show ImageFilter, FontFeature;\n\nimport 'package:flutter/cupertino.dart' show CupertinoPageTransitionsBuilder;\nimport 'package:flutter/material.dart';");
fs.writeFileSync(path.join(out, 'quiete_theme.dart'), dart);
console.log('ok', fs.readdirSync(out));
