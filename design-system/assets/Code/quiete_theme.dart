// Quiete — Flutter theme (generated from tokens.json; do not edit by hand).
// Dependencies: google_fonts.
// Usage:
//   MaterialApp(theme: QTheme.build(QAppTheme.recipes), ...)
//   final c = Theme.of(context).extension<QColors>()!;   // c.accent, c.inkMuted, ...
//   AnimatedOpacity(duration: QDur.slow, curve: QCurves.soft, ...)
// Each app picks ONE QAppTheme and never switches it.
import 'dart:ui' show ImageFilter, FontFeature;

import 'package:flutter/cupertino.dart' show CupertinoPageTransitionsBuilder;
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

enum QAppTheme { recipes, gymYellow, gymBlue, health }

/// Semantic colors. Same names in every app; values come from the app's theme.
@immutable
class QColors extends ThemeExtension<QColors> {
  const QColors({
    required this.bg,
    required this.surface,
    required this.surfaceRaised,
    required this.surfaceSunken,
    required this.line,
    required this.lineField,
    required this.lineStrong,
    required this.ink,
    required this.inkMuted,
    required this.inkFaint,
    required this.accent,
    required this.onAccent,
    required this.accentInk,
    required this.accentSoft,
    required this.tintWarm,
    required this.tintCool,
    required this.focus,
    required this.success,
    required this.warning,
    required this.danger,
    required this.scrim,
  });

  /// Screen background. Never used for cards or fields.
  final Color bg;
  /// Cards, list rows, the navigation bar and text fields: everything that sits on top of bg.
  final Color surface;
  /// Bottom sheets, modals, toasts, menus, the switch thumb: layers that float above surface.
  final Color surfaceRaised;
  /// Switch tracks, wells and skeletons: recessed areas.
  final Color surfaceSunken;
  /// Dividers and decorative 1px hairlines. Carries no meaning, so no minimum contrast.
  final Color line;
  /// Soft 1.5px border of text fields, as in the Pasti e spesa app: 15% of ink mixed into bg. Deliberately faint (about 1.4:1): a field is recognised by its surface fill and the label above it, and the focus ring appears on focus.
  final Color lineField;
  /// Border of high-contrast controls (the switch when off, borderless chips that need an outline). At least 3:1 on bg, surface and surface-sunken in every theme.
  final Color lineStrong;
  /// Primary text and icons on bg, surface, surface-raised, surface-sunken, accent-soft, tint-warm, tint-cool.
  final Color ink;
  /// Secondary text (subtitles, metadata, help text) on every surface and tint. At least 4.5:1 everywhere.
  final Color inkMuted;
  /// Disabled states and decoration only. Not guaranteed 4.5:1: never for text that must be read.
  final Color inkFaint;
  /// The app color: fill of the primary button, the switch when on. One filled element per screen, used sparingly.
  final Color accent;
  /// Text and icons on accent. Dark in the dark themes, because there the accent is light.
  final Color onAccent;
  /// Text, links and icons in the app color on bg, surface, surface-raised, accent-soft and the tints.
  final Color accentInk;
  /// Soft background in the app color: selected chips, the active tab, a card tint. Use ink or accent-ink on it.
  final Color accentSoft;
  /// Warm pastel tint (peach / terracotta) for claymorphism cards. Use ink, ink-muted or accent-ink on it.
  final Color tintWarm;
  /// Cool pastel tint (sky / mint) for claymorphism cards. Use ink, ink-muted or accent-ink on it.
  final Color tintCool;
  /// Keyboard focus ring (3px solid, 2px offset). At least 3:1 on every surface.
  final Color focus;
  /// Confirmations and completions, always with an icon or a word next to it. Readable as text on every surface.
  final Color success;
  /// Non-blocking warnings, with an icon or a word. Readable as text on every surface.
  final Color warning;
  /// Errors and destructive actions, with an icon or a word. Readable as text on every surface.
  final Color danger;
  /// Veil behind bottom sheets and modals.
  final Color scrim;

  static const recipes = QColors(
    bg: Color(0xFFF5F1E8),
    surface: Color(0xFFFFFCF6),
    surfaceRaised: Color(0xFFFFFFFF),
    surfaceSunken: Color(0xFFECE6D9),
    line: Color(0xFFE2DBCC),
    lineField: Color(0xFFD6D2CA),
    lineStrong: Color(0xFF847B6B),
    ink: Color(0xFF26231E),
    inkMuted: Color(0xFF655E53),
    inkFaint: Color(0xFFA39B8D),
    accent: Color(0xFF4F6B45),
    onAccent: Color(0xFFFFFCF6),
    accentInk: Color(0xFF46603D),
    accentSoft: Color(0xFFE3EADB),
    tintWarm: Color(0xFFF5DCCB),
    tintCool: Color(0xFFD9E6EA),
    focus: Color(0xFF46603D),
    success: Color(0xFF36703F),
    warning: Color(0xFF805D20),
    danger: Color(0xFFA8402A),
    scrim: Color.fromRGBO(38, 35, 30, 0.32),
  );

  static const gymYellow = QColors(
    bg: Color(0xFF0C0C0D),
    surface: Color(0xFF161618),
    surfaceRaised: Color(0xFF202023),
    surfaceSunken: Color(0xFF111113),
    line: Color(0xFF2A2A2E),
    lineField: Color(0xFF2F2F2F),
    lineStrong: Color(0xFF6A6A72),
    ink: Color(0xFFF3F2EE),
    inkMuted: Color(0xFFA3A29C),
    inkFaint: Color(0xFF6A6A66),
    accent: Color(0xFFF0CF4C),
    onAccent: Color(0xFF141210),
    accentInk: Color(0xFFF0CF4C),
    accentSoft: Color(0xFF2B2611),
    tintWarm: Color(0xFF2C2019),
    tintCool: Color(0xFF18232A),
    focus: Color(0xFFF0CF4C),
    success: Color(0xFF5FD08A),
    warning: Color(0xFFF1AA42),
    danger: Color(0xFFF48375),
    scrim: Color.fromRGBO(0, 0, 0, 0.6),
  );

  static const gymBlue = QColors(
    bg: Color(0xFF0A0C0E),
    surface: Color(0xFF14171A),
    surfaceRaised: Color(0xFF1D2125),
    surfaceSunken: Color(0xFF0F1113),
    line: Color(0xFF262B30),
    lineField: Color(0xFF2C2F31),
    lineStrong: Color(0xFF66707A),
    ink: Color(0xFFEEF2F5),
    inkMuted: Color(0xFF9AA3AB),
    inkFaint: Color(0xFF636B73),
    accent: Color(0xFF78C2F5),
    onAccent: Color(0xFF071521),
    accentInk: Color(0xFF88CAF6),
    accentSoft: Color(0xFF10243A),
    tintWarm: Color(0xFF2A2019),
    tintCool: Color(0xFF122433),
    focus: Color(0xFF78C2F5),
    success: Color(0xFF5FD08A),
    warning: Color(0xFFF2B54A),
    danger: Color(0xFFF48375),
    scrim: Color.fromRGBO(0, 0, 0, 0.6),
  );

  static const health = QColors(
    bg: Color(0xFFEFF3F2),
    surface: Color(0xFFFAFCFB),
    surfaceRaised: Color(0xFFFFFFFF),
    surfaceSunken: Color(0xFFE4EAE8),
    line: Color(0xFFD9E1DF),
    lineField: Color(0xFFCFD6D4),
    lineStrong: Color(0xFF74817E),
    ink: Color(0xFF1E2726),
    inkMuted: Color(0xFF566462),
    inkFaint: Color(0xFF93A09D),
    accent: Color(0xFF2E6E69),
    onAccent: Color(0xFFFAFCFB),
    accentInk: Color(0xFF28625D),
    accentSoft: Color(0xFFD9E9E6),
    tintWarm: Color(0xFFF2E6DC),
    tintCool: Color(0xFFDCE9ED),
    focus: Color(0xFF28625D),
    success: Color(0xFF36703F),
    warning: Color(0xFF805D20),
    danger: Color(0xFFA8402A),
    scrim: Color.fromRGBO(30, 39, 38, 0.32),
  );

  @override
  QColors copyWith({Color? bg, Color? surface, Color? surfaceRaised, Color? surfaceSunken, Color? line, Color? lineField, Color? lineStrong, Color? ink, Color? inkMuted, Color? inkFaint, Color? accent, Color? onAccent, Color? accentInk, Color? accentSoft, Color? tintWarm, Color? tintCool, Color? focus, Color? success, Color? warning, Color? danger, Color? scrim}) => QColors(
        bg: bg ?? this.bg,
        surface: surface ?? this.surface,
        surfaceRaised: surfaceRaised ?? this.surfaceRaised,
        surfaceSunken: surfaceSunken ?? this.surfaceSunken,
        line: line ?? this.line,
        lineField: lineField ?? this.lineField,
        lineStrong: lineStrong ?? this.lineStrong,
        ink: ink ?? this.ink,
        inkMuted: inkMuted ?? this.inkMuted,
        inkFaint: inkFaint ?? this.inkFaint,
        accent: accent ?? this.accent,
        onAccent: onAccent ?? this.onAccent,
        accentInk: accentInk ?? this.accentInk,
        accentSoft: accentSoft ?? this.accentSoft,
        tintWarm: tintWarm ?? this.tintWarm,
        tintCool: tintCool ?? this.tintCool,
        focus: focus ?? this.focus,
        success: success ?? this.success,
        warning: warning ?? this.warning,
        danger: danger ?? this.danger,
        scrim: scrim ?? this.scrim,
      );

  @override
  QColors lerp(ThemeExtension<QColors>? other, double t) {
    if (other is! QColors) return this;
    return QColors(
      bg: Color.lerp(bg, other.bg, t)!,
      surface: Color.lerp(surface, other.surface, t)!,
      surfaceRaised: Color.lerp(surfaceRaised, other.surfaceRaised, t)!,
      surfaceSunken: Color.lerp(surfaceSunken, other.surfaceSunken, t)!,
      line: Color.lerp(line, other.line, t)!,
      lineField: Color.lerp(lineField, other.lineField, t)!,
      lineStrong: Color.lerp(lineStrong, other.lineStrong, t)!,
      ink: Color.lerp(ink, other.ink, t)!,
      inkMuted: Color.lerp(inkMuted, other.inkMuted, t)!,
      inkFaint: Color.lerp(inkFaint, other.inkFaint, t)!,
      accent: Color.lerp(accent, other.accent, t)!,
      onAccent: Color.lerp(onAccent, other.onAccent, t)!,
      accentInk: Color.lerp(accentInk, other.accentInk, t)!,
      accentSoft: Color.lerp(accentSoft, other.accentSoft, t)!,
      tintWarm: Color.lerp(tintWarm, other.tintWarm, t)!,
      tintCool: Color.lerp(tintCool, other.tintCool, t)!,
      focus: Color.lerp(focus, other.focus, t)!,
      success: Color.lerp(success, other.success, t)!,
      warning: Color.lerp(warning, other.warning, t)!,
      danger: Color.lerp(danger, other.danger, t)!,
      scrim: Color.lerp(scrim, other.scrim, t)!,
    );
  }
}

/// Brand palette for graphics, app icons and brand material. Screens use QColors.
abstract final class QPalette {
  static const oat = Color(0xFFF5F1E8);
  static const sage = Color(0xFF4F6B45);
  static const clay = Color(0xFFC4703F);
  static const night = Color(0xFF0C0C0D);
  static const sun = Color(0xFFF0CF4C);
  static const sky = Color(0xFF78C2F5);
}

abstract final class QSpace {
  static const double s1 = 4;
  static const double s2 = 8;
  static const double s3 = 12;
  static const double s4 = 16;
  static const double s5 = 24;
  static const double s6 = 32;
  static const double s7 = 48;
  static const double s8 = 64;
}

abstract final class QRadius {
  static const double sm = 8;
  static const double md = 12;
  static const double lg = 24;
  static const double xl = 32;
  static const double full = 999;
}

abstract final class QDur {
  static const instant = Duration(milliseconds: 100);
  static const quick = Duration(milliseconds: 180);
  static const letter = Duration(milliseconds: 260);
  static const base = Duration(milliseconds: 320);
  static const slow = Duration(milliseconds: 520);
  static const gentle = Duration(milliseconds: 900);
  static const stagger = Duration(milliseconds: 45);
}

abstract final class QCurves {
  static const soft = Cubic(0.22, 1, 0.36, 1);
  static const glide = Cubic(0.65, 0, 0.35, 1);
  static const settle = Cubic(0.34, 1.4, 0.64, 1);
  static const exit = Cubic(0.55, 0, 0.75, 0.2);
  static const sheet = Cubic(0.32, 0.72, 0, 1);
  static const fluid = Cubic(0.4, 0, 0.2, 1);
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

  static const recipes = QShadows(
    clay: [BoxShadow(color: Color.fromRGBO(92, 72, 40, 0.14), offset: Offset(0, 10), blurRadius: 24), BoxShadow(color: Color.fromRGBO(92, 72, 40, 0.06), offset: Offset(0, 2), blurRadius: 4)],
    claySm: [BoxShadow(color: Color.fromRGBO(92, 72, 40, 0.12), offset: Offset(0, 4), blurRadius: 10)],
    clayAccent: [BoxShadow(color: Color.fromRGBO(79, 107, 69, 0.3), offset: Offset(0, 10), blurRadius: 20)],
    float: [BoxShadow(color: Color.fromRGBO(92, 72, 40, 0.06), offset: Offset(0, 2), blurRadius: 6), BoxShadow(color: Color.fromRGBO(92, 72, 40, 0.16), offset: Offset(0, 18), blurRadius: 48)],
    highlight: Color.fromRGBO(255, 255, 255, 0.45),
    shade: Color.fromRGBO(120, 95, 60, 0.12),
    pressedShade: Color.fromRGBO(92, 72, 40, 0.18),
  );

  static const gymYellow = QShadows(
    clay: [BoxShadow(color: Color.fromRGBO(0, 0, 0, 0.55), offset: Offset(0, 12), blurRadius: 28)],
    claySm: [BoxShadow(color: Color.fromRGBO(0, 0, 0, 0.5), offset: Offset(0, 6), blurRadius: 14)],
    clayAccent: [BoxShadow(color: Color.fromRGBO(240, 207, 76, 0.2), offset: Offset(0, 10), blurRadius: 24)],
    float: [BoxShadow(color: Color.fromRGBO(0, 0, 0, 0.6), offset: Offset(0, 12), blurRadius: 40)],
    highlight: Color.fromRGBO(255, 255, 255, 0.05),
    shade: Color.fromRGBO(0, 0, 0, 0.45),
    pressedShade: Color.fromRGBO(0, 0, 0, 0.6),
  );

  static const gymBlue = QShadows(
    clay: [BoxShadow(color: Color.fromRGBO(0, 0, 0, 0.55), offset: Offset(0, 12), blurRadius: 28)],
    claySm: [BoxShadow(color: Color.fromRGBO(0, 0, 0, 0.5), offset: Offset(0, 6), blurRadius: 14)],
    clayAccent: [BoxShadow(color: Color.fromRGBO(120, 194, 245, 0.2), offset: Offset(0, 10), blurRadius: 24)],
    float: [BoxShadow(color: Color.fromRGBO(0, 0, 0, 0.6), offset: Offset(0, 12), blurRadius: 40)],
    highlight: Color.fromRGBO(220, 240, 255, 0.05),
    shade: Color.fromRGBO(0, 0, 0, 0.45),
    pressedShade: Color.fromRGBO(0, 0, 0, 0.6),
  );

  static const health = QShadows(
    clay: [BoxShadow(color: Color.fromRGBO(40, 70, 66, 0.14), offset: Offset(0, 10), blurRadius: 24), BoxShadow(color: Color.fromRGBO(40, 70, 66, 0.06), offset: Offset(0, 2), blurRadius: 4)],
    claySm: [BoxShadow(color: Color.fromRGBO(40, 70, 66, 0.12), offset: Offset(0, 4), blurRadius: 10)],
    clayAccent: [BoxShadow(color: Color.fromRGBO(46, 110, 105, 0.3), offset: Offset(0, 10), blurRadius: 20)],
    float: [BoxShadow(color: Color.fromRGBO(40, 70, 66, 0.06), offset: Offset(0, 2), blurRadius: 6), BoxShadow(color: Color.fromRGBO(40, 70, 66, 0.16), offset: Offset(0, 18), blurRadius: 48)],
    highlight: Color.fromRGBO(255, 255, 255, 0.45),
    shade: Color.fromRGBO(50, 90, 85, 0.12),
    pressedShade: Color.fromRGBO(40, 70, 66, 0.18),
  );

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

  static TextStyle get display => _m(40, 44, FontWeight.w700, -0.02);
  static TextStyle get title1 => _m(28, 34, FontWeight.w700, -0.015);
  static TextStyle get title2 => _m(22, 28, FontWeight.w600, -0.01);
  static TextStyle get headline => _m(17, 24, FontWeight.w600);
  static TextStyle get body => _m(16, 24, FontWeight.w400);
  static TextStyle get callout => _m(15, 22, FontWeight.w500);
  static TextStyle get caption => _m(13, 18, FontWeight.w500);
  static TextStyle get label => _m(12, 16, FontWeight.w700, 0.06);
  static TextStyle get numberXl => _m(56, 56, FontWeight.w800, -0.03, true);
  static TextStyle get numberMd => _m(24, 28, FontWeight.w700, -0.01, true);
}

abstract final class QTheme {
  static QColors colors(QAppTheme t) => switch (t) {
        QAppTheme.recipes => QColors.recipes,
        QAppTheme.gymYellow => QColors.gymYellow,
        QAppTheme.gymBlue => QColors.gymBlue,
        QAppTheme.health => QColors.health,
      };

  static QShadows shadows(QAppTheme t) => switch (t) {
        QAppTheme.recipes => QShadows.recipes,
        QAppTheme.gymYellow => QShadows.gymYellow,
        QAppTheme.gymBlue => QShadows.gymBlue,
        QAppTheme.health => QShadows.health,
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
