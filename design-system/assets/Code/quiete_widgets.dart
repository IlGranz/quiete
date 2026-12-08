// Quiete — Flutter widgets for the brand moves (written by hand, not generated).
// Needs quiete_theme.dart next to it. Each widget reads QColors / QShadows from the theme.
//
//   QGround        tells QField which color is behind it (bg by default, surface in cards)
//   QField         text field whose label rises letter by letter and stops on the border
//   QMorphButton   loading button: label -> breathing particle cloud -> check or alert -> label
//   QMeltDelete    delete with confirmation; a close button melts out of the pill and comes away
//   QSegment       segmented control with the fluid move (slow start, speeds up, blurs out)
//   QTabBar        bottom navigation bar with the same fluid move
//   showQSheet     bottom sheet: 1:1 drag, closes past 100px, swipeable pages, height follows
//   QBlurStack     list whose items fly in from the add button, blurred along their motion
//   QFinishWave    end-of-task moment: aura, wave into a haze, summary breathing in
//   QBreathe       particle loader: a breathing cloud of points on a turning sphere
//   QThemeReveal   theme switch: the new theme opens as a circle out of the button
import 'dart:math' as math;
import 'dart:typed_data';
import 'dart:ui' as ui;
import 'dart:ui' show ImageFilter, lerpDouble;

import 'package:flutter/material.dart';
import 'package:flutter/physics.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/scheduler.dart' show Ticker;

import 'quiete_theme.dart';

QColors _colors(BuildContext context) => Theme.of(context).extension<QColors>()!;
QShadows _shadows(BuildContext context) => Theme.of(context).extension<QShadows>()!;
bool _reduce(BuildContext context) => MediaQuery.of(context).disableAnimations;

/// The color of the surface behind a group of fields. QField cuts its border with it.
/// Wrap the content of a card: `QGround(color: c.surface, child: ...)`.
class QGround extends InheritedWidget {
  const QGround({super.key, required this.color, required super.child});
  final Color color;

  static Color of(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<QGround>()?.color ?? _colors(context).bg;

  @override
  bool updateShouldNotify(QGround oldWidget) => oldWidget.color != color;
}

/// Text field as in the "Pasti e spesa" app. The label sits inside the field; on focus, or once
/// there is text, it rises letter by letter (each in dur-letter, 35ms apart at most) and stops on
/// the border, cutting it with the ground color.
class QField extends StatefulWidget {
  const QField({
    super.key,
    required this.label,
    this.controller,
    this.focusNode,
    this.hint,
    this.help,
    this.error,
    this.keyboardType,
    this.textInputAction,
    this.minLines,
    this.maxLines = 1,
    this.onChanged,
    this.onSubmitted,
  });

  final String label;
  final TextEditingController? controller;
  final FocusNode? focusNode;
  /// Shown only while the field is focused and empty.
  final String? hint;
  final String? help;
  /// Error text; turns the border and the label to danger.
  final String? error;
  final TextInputType? keyboardType;
  final TextInputAction? textInputAction;
  final int? minLines;
  final int? maxLines;
  final ValueChanged<String>? onChanged;
  final ValueChanged<String>? onSubmitted;

  @override
  State<QField> createState() => _QFieldState();
}

class _QFieldState extends State<QField> with SingleTickerProviderStateMixin {
  late final TextEditingController _text = widget.controller ?? TextEditingController();
  late final FocusNode _focus = widget.focusNode ?? FocusNode();
  late final AnimationController _c;
  late final double _step; // ms between two letters

  @override
  void initState() {
    super.initState();
    final n = math.max(widget.label.length, 1);
    _step = math.min(35, QDur.letter.inMilliseconds / n);
    _c = AnimationController(
      vsync: this,
      duration: Duration(milliseconds: (QDur.letter.inMilliseconds + _step * (n - 1)).round()),
      value: _raised ? 1 : 0,
    );
    _focus.addListener(_sync);
    _text.addListener(_sync);
  }

  bool get _raised => _focus.hasFocus || _text.text.isNotEmpty;

  void _sync() {
    if (!mounted) return;
    setState(() {});
    _raised ? _c.forward() : _c.reverse();
  }

  @override
  void dispose() {
    _focus.removeListener(_sync);
    _text.removeListener(_sync);
    if (widget.controller == null) _text.dispose();
    if (widget.focusNode == null) _focus.dispose();
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final c = _colors(context);
    final ground = QGround.of(context);
    final hasError = widget.error != null;
    final reduce = _reduce(context);
    final total = _c.duration!.inMilliseconds.toDouble();
    final letters = widget.label.characters.toList();

    OutlineInputBorder border(Color color) => OutlineInputBorder(
          borderRadius: BorderRadius.circular(QRadius.md),
          borderSide: BorderSide(color: color, width: 1.5),
        );

    final field = Semantics(
      label: widget.label,
      child: TextField(
        controller: _text,
        focusNode: _focus,
        keyboardType: widget.keyboardType,
        textInputAction: widget.textInputAction,
        minLines: widget.minLines,
        maxLines: widget.maxLines,
        onChanged: widget.onChanged,
        onSubmitted: widget.onSubmitted,
        style: QText.body.copyWith(color: c.ink),
        cursorColor: c.accentInk,
        decoration: InputDecoration(
          isDense: true,
          filled: false,
          hintText: _focus.hasFocus ? widget.hint : null,
          hintStyle: QText.body.copyWith(color: c.inkMuted.withValues(alpha: 0.7)),
          contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 11),
          enabledBorder: border(hasError ? c.danger : c.lineField),
          focusedBorder: border(hasError ? c.danger : c.focus),
        ),
      ),
    );

    final label = ExcludeSemantics(
      child: AnimatedBuilder(
        animation: _c,
        builder: (context, _) {
          final up = hasError ? c.danger : c.accentInk;
          return Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              for (var i = 0; i < letters.length; i++)
                Builder(builder: (context) {
                  final start = reduce ? 0.0 : (i * _step) / total;
                  final end = reduce ? 1.0 : math.min(1.0, (i * _step + QDur.letter.inMilliseconds) / total);
                  final t = QCurves.soft.transform(((_c.value - start) / (end - start)).clamp(0.0, 1.0));
                  return Transform.translate(
                    offset: Offset(0, -22 * t),
                    child: Container(
                      color: ground,
                      padding: EdgeInsets.only(
                        left: i == 0 ? 3 : 0,
                        right: i == letters.length - 1 ? 3 : 0,
                      ),
                      child: Text(
                        letters[i],
                        style: QText.body.copyWith(
                          fontSize: lerpDouble(16, 13, t),
                          height: 24 / lerpDouble(16, 13, t)!,
                          fontWeight: t > 0.01 ? FontWeight.w500 : FontWeight.w400,
                          color: Color.lerp(c.inkMuted, up, t),
                        ),
                      ),
                    ),
                  );
                }),
            ],
          );
        },
      ),
    );

    final helpText = widget.error ?? widget.help;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      children: [
        Stack(
          clipBehavior: Clip.none,
          children: [
            Padding(padding: const EdgeInsets.only(top: 10), child: field),
            Positioned(left: 6, top: 20, child: IgnorePointer(child: label)),
          ],
        ),
        if (helpText != null)
          Padding(
            padding: const EdgeInsets.only(top: 6),
            child: Text(
              helpText,
              style: QText.caption.copyWith(fontWeight: FontWeight.w400, color: hasError ? c.danger : c.inkMuted),
            ),
          ),
      ],
    );
  }
}

/// Loading button ("Morph"). [onPressed] runs the task: when it completes the button shows a
/// check and [doneText]; when it throws, an alert and [errorText]. After [hold] it grows back.
class QMorphButton extends StatefulWidget {
  const QMorphButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.doneText,
    this.errorText,
    this.soft = false,
    this.hold = const Duration(milliseconds: 1500),
  });

  final String label;
  final Future<void> Function() onPressed;
  final String? doneText;
  final String? errorText;
  /// Surface button instead of the accent one.
  final bool soft;
  final Duration hold;

  @override
  State<QMorphButton> createState() => _QMorphButtonState();
}

enum _Morph { idle, loading, done, error }

class _QMorphButtonState extends State<QMorphButton> {
  _Morph _s = _Morph.idle;
  String? _status;

  Future<void> _run() async {
    if (_s != _Morph.idle) return;
    setState(() { _s = _Morph.loading; _status = null; });
    try {
      await widget.onPressed();
      if (!mounted) return;
      setState(() { _s = _Morph.done; _status = widget.doneText; });
    } catch (_) {
      if (!mounted) return;
      setState(() { _s = _Morph.error; _status = widget.errorText; });
    }
    await Future.delayed(widget.hold);
    if (mounted) setState(() { _s = _Morph.idle; _status = null; });
  }

  @override
  Widget build(BuildContext context) {
    final c = _colors(context);
    final labelStyle = QText.callout.copyWith(fontWeight: FontWeight.w700);
    final tp = TextPainter(
      text: TextSpan(text: widget.label, style: labelStyle),
      textDirection: Directionality.of(context),
      textScaler: MediaQuery.textScalerOf(context),
    )..layout();
    final idleW = tp.width + 2 * QSpace.s5;
    final err = _s == _Morph.error;
    final fill = err ? c.surface : (widget.soft ? c.surface : c.accent);
    final fg = err ? c.danger : (widget.soft ? c.ink : c.onAccent);

    Widget icon;
    switch (_s) {
      case _Morph.idle:
        icon = Text(widget.label, key: const ValueKey('l'), style: labelStyle.copyWith(color: fg), maxLines: 1);
      case _Morph.loading:
        // the Breathe cloud takes the place of a spinner
        icon = QBreathe(key: const ValueKey('s'), size: 40, color: fg, spin: 4.5);
      case _Morph.done:
        icon = _DrawnIcon(key: const ValueKey('d'), color: fg, check: true);
      case _Morph.error:
        icon = _DrawnIcon(key: const ValueKey('e'), color: fg, check: false);
    }

    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        Semantics(
          button: true,
          label: widget.label,
          value: _status,
          child: QPressable(
            onTap: _run,
            child: AnimatedContainer(
              duration: QDur.slow,
              curve: QCurves.glide,
              width: _s == _Morph.idle ? idleW : 52,
              height: 52,
              decoration: BoxDecoration(
                color: fill,
                borderRadius: BorderRadius.circular(QRadius.full),
                boxShadow: (widget.soft || err) ? _shadows(context).clay : _shadows(context).clayAccent,
              ),
              alignment: Alignment.center,
              child: AnimatedSwitcher(
                duration: QDur.base,
                switchInCurve: QCurves.settle,
                switchOutCurve: QCurves.soft,
                transitionBuilder: (child, a) => FadeTransition(
                  opacity: a,
                  child: ScaleTransition(scale: Tween(begin: 0.6, end: 1.0).animate(a), child: child),
                ),
                child: icon,
              ),
            ),
          ),
        ),
        AnimatedOpacity(
          opacity: _status == null ? 0 : 1,
          duration: QDur.base,
          curve: QCurves.soft,
          child: Padding(
            padding: const EdgeInsets.only(top: QSpace.s2),
            child: Text(_status ?? ' ', style: QText.caption.copyWith(color: err ? c.danger : c.inkMuted)),
          ),
        ),
      ],
    );
  }
}

class _DrawnIcon extends StatefulWidget {
  const _DrawnIcon({super.key, required this.color, required this.check});
  final Color color;
  final bool check;

  @override
  State<_DrawnIcon> createState() => _DrawnIconState();
}

class _DrawnIconState extends State<_DrawnIcon> with SingleTickerProviderStateMixin {
  late final AnimationController _c = AnimationController(vsync: this, duration: QDur.slow)..forward();

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => SizedBox(
        width: 24,
        height: 24,
        child: CustomPaint(
          painter: _StrokePainter(CurvedAnimation(parent: _c, curve: QCurves.settle), widget.color, widget.check),
        ),
      );
}

class _StrokePainter extends CustomPainter {
  _StrokePainter(this.t, this.color, this.check) : super(repaint: t);
  final Animation<double> t;
  final Color color;
  final bool check;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 24;
    final paint = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.25 * s
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    final path = Path();
    if (check) {
      path
        ..moveTo(5 * s, 12.5 * s)
        ..lineTo(9.5 * s, 17 * s)
        ..lineTo(19 * s, 7.5 * s);
    } else {
      path
        ..moveTo(12 * s, 6 * s)
        ..lineTo(12 * s, 14 * s)
        ..moveTo(12 * s, 18 * s)
        ..lineTo(12 * s, 18.01 * s);
    }
    final v = t.value.clamp(0.0, 1.0);
    for (final m in path.computeMetrics()) {
      canvas.drawPath(m.extractPath(0, m.length * v), paint);
    }
  }

  @override
  bool shouldRepaint(_StrokePainter old) => old.color != color || old.check != check;
}

/// Delete with confirmation ("Melt"). At rest a plain danger pill. The first tap arms it: the
/// pill slides left and turns dark ([confirmLabel]) while a round close button melts out of its
/// right end and comes clean away (a metaball bridge that thins to nothing). [onConfirm] runs on
/// the second tap; the close button disarms it. A press shrinks only the touched shape to 0.95.
class QMeltDelete extends StatefulWidget {
  const QMeltDelete({
    super.key,
    required this.onConfirm,
    this.label = 'Delete',
    this.confirmLabel = 'Confirm',
    this.cancelLabel = 'Cancel',
  });

  final VoidCallback onConfirm;
  final String label;
  final String confirmLabel;
  final String cancelLabel;

  @override
  State<QMeltDelete> createState() => _QMeltDeleteState();
}

class _QMeltDeleteState extends State<QMeltDelete> with TickerProviderStateMixin {
  late final AnimationController _c = AnimationController(vsync: this, duration: QDur.slow);
  late final AnimationController _pressPill =
      AnimationController(vsync: this, duration: QDur.instant, reverseDuration: QDur.base);
  late final AnimationController _pressDot =
      AnimationController(vsync: this, duration: QDur.instant, reverseDuration: QDur.base);
  bool _armed = false;

  void _arm(bool on) {
    setState(() => _armed = on);
    on ? _c.forward() : _c.reverse();
  }

  @override
  void dispose() {
    _c.dispose();
    _pressPill.dispose();
    _pressDot.dispose();
    super.dispose();
  }

  Widget _hit({required AnimationController press, required VoidCallback onTap, required Widget child}) =>
      GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTapDown: (_) => press.forward(),
        onTapUp: (_) => press.reverse(),
        onTapCancel: () => press.reverse(),
        onTap: onTap,
        child: child,
      );

  @override
  Widget build(BuildContext context) {
    final c = _colors(context);
    final reduce = _reduce(context);
    final style = QText.callout.copyWith(fontWeight: FontWeight.w700, color: c.bg);
    final dir = Directionality.of(context);
    double w(String s) => (TextPainter(text: TextSpan(text: s, style: style), textDirection: dir)..layout()).width;
    final pillW = math.max(140.0, math.max(w(widget.label), w(widget.confirmLabel)) + 56);
    const h = 52.0, gap = 16.0;
    const rest = (gap + h) / 2; // at rest the pill sits in the middle of the whole width

    return SizedBox(
      width: pillW + gap + h,
      height: h,
      child: AnimatedBuilder(
        animation: Listenable.merge([_c, _pressPill, _pressDot]),
        builder: (context, _) {
          final t = _c.value;
          final slide = reduce ? (t > 0.5 ? 1.0 : 0.0) : QCurves.settle.transform(t);
          final tint = QCurves.soft.transform((t / 0.58).clamp(0.0, 1.0)); // ~300ms of the 520
          final pillX = rest * (1 - slide);
          final dotX = lerpDouble(rest + (pillW - h) / 2, pillW + gap, slide)!;
          final pillScale = 1 - 0.05 * QCurves.soft.transform(_pressPill.value);
          final dotScale = 1 - 0.05 * QCurves.soft.transform(_pressDot.value);
          return Stack(
            clipBehavior: Clip.none,
            children: [
              Positioned.fill(
                child: CustomPaint(
                  painter: _MeltPainter(
                    pillX: pillX,
                    pillW: pillW,
                    dotX: dotX,
                    h: h,
                    pillScale: pillScale,
                    dotScale: dotScale,
                    color: Color.lerp(c.danger, c.ink, tint)!,
                  ),
                ),
              ),
              Positioned(
                left: dotX,
                top: 0,
                width: h,
                height: h,
                child: IgnorePointer(
                  ignoring: !_armed,
                  child: Opacity(
                    opacity: ((t - 0.45) / 0.55).clamp(0.0, 1.0),
                    child: Semantics(
                      button: true,
                      label: widget.cancelLabel,
                      child: _hit(
                        press: _pressDot,
                        onTap: () => _arm(false),
                        child: Transform.scale(scale: dotScale, child: Icon(Icons.close_rounded, size: 20, color: c.bg)),
                      ),
                    ),
                  ),
                ),
              ),
              Positioned(
                left: pillX,
                top: 0,
                width: pillW,
                height: h,
                child: Semantics(
                  button: true,
                  label: _armed ? widget.confirmLabel : widget.label,
                  child: _hit(
                    press: _pressPill,
                    onTap: () => _armed ? widget.onConfirm() : _arm(true),
                    child: Transform.scale(
                      scale: pillScale,
                      child: Stack(alignment: Alignment.center, children: [
                        Opacity(
                          opacity: 1 - tint,
                          child: Transform.translate(offset: Offset(0, -8 * tint), child: Text(widget.label, style: style)),
                        ),
                        Opacity(
                          opacity: tint,
                          child: Transform.translate(
                            offset: Offset(0, 8 * (1 - tint)),
                            child: Text(widget.confirmLabel, style: style),
                          ),
                        ),
                      ]),
                    ),
                  ),
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}

/// Paints the pill, the close dot and the gooey bridge between the pill's end cap and the dot
/// as one shape, with a crisp edge and one soft shadow.
class _MeltPainter extends CustomPainter {
  _MeltPainter({
    required this.pillX,
    required this.pillW,
    required this.dotX,
    required this.h,
    required this.pillScale,
    required this.dotScale,
    required this.color,
  });
  final double pillX, pillW, dotX, h, pillScale, dotScale;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final r = h / 2;
    final pc = Offset(pillX + pillW / 2, r);
    final pill = RRect.fromRectAndRadius(
      Rect.fromCenter(center: pc, width: pillW * pillScale, height: h * pillScale),
      Radius.circular(r * pillScale),
    );
    final dc = Offset(dotX + r, r);
    var shape = Path.combine(PathOperation.union, Path()..addRRect(pill), Path()..addOval(Rect.fromCircle(center: dc, radius: r * dotScale)));
    final cap = Offset(pc.dx + (pillW / 2 - r) * pillScale, r);
    final bridge = _metaball(cap, r * pillScale, dc, r * dotScale, maxGap: 14);
    if (bridge != null) shape = Path.combine(PathOperation.union, shape, bridge);
    canvas.drawPath(
      shape.shift(const Offset(0, 6)),
      Paint()
        ..color = const Color(0x1F000000)
        ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 6),
    );
    canvas.drawPath(shape, Paint()..color = color);
  }

  @override
  bool shouldRepaint(_MeltPainter old) =>
      old.pillX != pillX || old.dotX != dotX || old.color != color || old.pillScale != pillScale ||
      old.dotScale != dotScale || old.pillW != pillW;
}

/// The bridge between two circles, metaball style: full while they overlap, its neck thinning to
/// nothing once they are [maxGap] apart.
Path? _metaball(Offset c1, double r1, Offset c2, double r2, {required double maxGap}) {
  final d = (c2 - c1).distance;
  final touch = r1 + r2;
  if (d < 0.5 || d <= (r1 - r2).abs() || d >= touch + maxGap) return null;
  final v = 0.5 * (1 - ((d - touch) / maxGap).clamp(0.0, 1.0));
  if (v < 0.01) return null;
  var u1 = 0.0, u2 = 0.0;
  if (d < touch) {
    u1 = math.acos(((r1 * r1 + d * d - r2 * r2) / (2 * r1 * d)).clamp(-1.0, 1.0));
    u2 = math.acos(((r2 * r2 + d * d - r1 * r1) / (2 * r2 * d)).clamp(-1.0, 1.0));
  }
  final angle = (c2 - c1).direction;
  final spread = math.acos(((r1 - r2) / d).clamp(-1.0, 1.0));
  final a1 = angle + u1 + (spread - u1) * v;
  final a2 = angle - u1 - (spread - u1) * v;
  final a3 = angle + math.pi - u2 - (math.pi - u2 - spread) * v;
  final a4 = angle - math.pi + u2 + (math.pi - u2 - spread) * v;
  Offset at(Offset c, double a, double r) => c + Offset.fromDirection(a, r);
  final p1 = at(c1, a1, r1), p2 = at(c1, a2, r1), p3 = at(c2, a3, r2), p4 = at(c2, a4, r2);
  final k = math.min(v * 2.4, (p1 - p3).distance / touch) * math.min(1.0, d * 2 / touch);
  final h1 = at(p1, a1 - math.pi / 2, r1 * k), h2 = at(p2, a2 + math.pi / 2, r1 * k);
  final h3 = at(p3, a3 + math.pi / 2, r2 * k), h4 = at(p4, a4 - math.pi / 2, r2 * k);
  return Path()
    ..moveTo(p1.dx, p1.dy)
    ..cubicTo(h1.dx, h1.dy, h3.dx, h3.dy, p3.dx, p3.dy)
    ..lineTo(p4.dx, p4.dy)
    ..cubicTo(h4.dx, h4.dy, h2.dx, h2.dy, p2.dx, p2.dy)
    ..close();
}

/// Fluid segmented control. The pill sets off slowly, speeds up and lands softly (ease-fluid over
/// dur-gentle), blurring while it travels and sharpening as it lands; the labels change color
/// exactly where its edge passes. A held cell sinks to 0.96.
class QSegment extends StatelessWidget {
  const QSegment({super.key, required this.labels, this.initial = 0, this.onChanged, this.soft = false});
  final List<String> labels;
  final int initial;
  final ValueChanged<int>? onChanged;
  /// Raised surface pill instead of the accent one.
  final bool soft;

  @override
  Widget build(BuildContext context) {
    final c = _colors(context);
    final s = _shadows(context);
    final style = QText.callout.copyWith(fontSize: 14, fontWeight: FontWeight.w600);
    return _QFluid(
      labels: labels,
      index: initial,
      onChanged: onChanged,
      height: 52,
      padding: 4,
      track: BoxDecoration(color: c.surfaceSunken, borderRadius: BorderRadius.circular(QRadius.full)),
      pill: BoxDecoration(
        color: soft ? c.surfaceRaised : c.accent,
        borderRadius: BorderRadius.circular(QRadius.full),
        boxShadow: soft ? s.claySm : s.clayAccent,
      ),
      base: c.inkMuted,
      selected: soft ? c.accentInk : c.onAccent,
      cell: (i, color) => Center(child: Text(labels[i], style: style.copyWith(color: color), maxLines: 1)),
    );
  }
}

class QTabItem {
  const QTabItem(this.icon, this.label);
  final IconData icon;
  final String label;
}

/// Bottom navigation bar with the same fluid move as [QSegment]: an accent-soft pill on a clay
/// surface, 22px icons and one-word labels.
///
/// `glass: true` gives the candidate glass variant instead (see [_QGlassTabBar]): a dark bar
/// where the selection is a drop of glass. Both stay available until one is chosen.
class QTabBar extends StatelessWidget {
  const QTabBar({super.key, required this.items, this.index = 0, this.onChanged, this.glass = false});
  final List<QTabItem> items;
  final int index;
  final ValueChanged<int>? onChanged;
  final bool glass;

  @override
  Widget build(BuildContext context) {
    if (glass) return _QGlassTabBar(items: items, index: index, onChanged: onChanged);
    final c = _colors(context);
    final s = _shadows(context);
    final style = QText.callout.copyWith(fontSize: 12, height: 16 / 12, fontWeight: FontWeight.w600);
    return _QFluid(
      labels: [for (final it in items) it.label],
      index: index,
      onChanged: onChanged,
      height: 68,
      padding: QSpace.s2,
      track: BoxDecoration(color: c.surface, borderRadius: BorderRadius.circular(QRadius.full), boxShadow: s.clay),
      pill: BoxDecoration(color: c.accentSoft, borderRadius: BorderRadius.circular(QRadius.full)),
      base: c.inkMuted,
      selected: c.accentInk,
      cell: (i, color) => Column(mainAxisAlignment: MainAxisAlignment.center, children: [
        Icon(items[i].icon, size: 22, color: color),
        const SizedBox(height: 2),
        Text(items[i].label, style: style.copyWith(color: color), maxLines: 1),
      ]),
    );
  }
}

class _QFluid extends StatefulWidget {
  const _QFluid({
    required this.labels,
    required this.index,
    required this.onChanged,
    required this.height,
    required this.padding,
    required this.track,
    required this.pill,
    required this.base,
    required this.selected,
    required this.cell,
  });
  final List<String> labels;
  final int index;
  final ValueChanged<int>? onChanged;
  final double height, padding;
  final BoxDecoration track, pill;
  final Color base, selected;
  final Widget Function(int index, Color color) cell;

  @override
  State<_QFluid> createState() => _QFluidState();
}

class _QFluidState extends State<_QFluid> with SingleTickerProviderStateMixin {
  late int _index = widget.index;
  late int _prev = widget.index;
  late double _from = widget.index.toDouble();
  int? _held;
  late final AnimationController _c = AnimationController(vsync: this, duration: QDur.gentle, value: 1);

  double get _pos => lerpDouble(_from, _index.toDouble(), QCurves.fluid.transform(_c.value))!;
  // 0 -> 1 -> 0, peaking a little before the middle: the blur and the squash on the way.
  double get _bell => _c.value >= 1 ? 0 : math.sin(math.pi * math.pow(_c.value, 0.8));

  @override
  void didUpdateWidget(_QFluid old) {
    super.didUpdateWidget(old);
    if (widget.index != old.index) _select(widget.index, notify: false);
  }

  void _select(int i, {bool notify = true}) {
    if (i == _index) return;
    final current = _pos;
    setState(() {
      _from = current;
      _prev = _index;
      _index = i;
    });
    if (_reduce(context)) {
      _c.value = 1;
    } else {
      _c.forward(from: 0);
    }
    if (notify) widget.onChanged?.call(i);
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  Widget _blur(double sigma, Widget child) =>
      sigma < 0.05 ? child : ImageFiltered(imageFilter: ImageFilter.blur(sigmaX: sigma, sigmaY: sigma), child: child);

  @override
  Widget build(BuildContext context) {
    final n = widget.labels.length;
    return Container(
      height: widget.height,
      padding: EdgeInsets.all(widget.padding),
      decoration: widget.track,
      child: LayoutBuilder(builder: (context, box) {
        final cell = box.maxWidth / n;
        return AnimatedBuilder(
          animation: _c,
          builder: (context, _) {
            final x = _pos * cell;
            final b = _bell;
            final pill = RRect.fromLTRBR(x, 0, x + cell, box.maxHeight, const Radius.circular(QRadius.full));
            Widget row(Color color) => Row(children: [
                  for (var i = 0; i < n; i++)
                    Expanded(
                      child: AnimatedScale(
                        scale: _held == i ? 0.96 : 1,
                        duration: QDur.base,
                        curve: QCurves.settle,
                        child: _blur(i == _prev || i == _index ? 2.5 * b : 0, widget.cell(i, color)),
                      ),
                    ),
                ]);
            return Stack(children: [
              Positioned(
                left: x,
                top: 0,
                bottom: 0,
                width: cell,
                child: Transform.scale(
                  scaleX: 1 + 0.05 * b,
                  scaleY: 1 - 0.1 * b,
                  child: _blur(5 * b, DecoratedBox(decoration: widget.pill)),
                ),
              ),
              Positioned.fill(child: row(widget.base)),
              Positioned.fill(child: ClipPath(clipper: _RRectClipper(pill), child: row(widget.selected))),
              Positioned.fill(
                child: Row(children: [
                  for (var i = 0; i < n; i++)
                    Expanded(
                      child: Semantics(
                        button: true,
                        selected: i == _index,
                        label: widget.labels[i],
                        child: GestureDetector(
                          behavior: HitTestBehavior.opaque,
                          onTapDown: (_) => setState(() => _held = i),
                          onTapUp: (_) => setState(() => _held = null),
                          onTapCancel: () => setState(() => _held = null),
                          onTap: () => _select(i),
                        ),
                      ),
                    ),
                ]),
              ),
            ]);
          },
        );
      }),
    );
  }
}

/// Glass tab bar (candidate). The selection is a drop of glass driven by two springs: x (its
/// centre) and lift (0 resting in its cell, 1 inflated past the bar). Through the drop you see a
/// magnified copy of the bar. Touch: it inflates where it is and follows only once the finger
/// moves. Release or tap: the tab under the finger is chosen, the drop glides over and deflates
/// once it has landed (and after a short minimum, so a quick tap still shows the whole move).
class _QGlassTabBar extends StatefulWidget {
  const _QGlassTabBar({required this.items, required this.index, required this.onChanged});
  final List<QTabItem> items;
  final int index;
  final ValueChanged<int>? onChanged;

  @override
  State<_QGlassTabBar> createState() => _QGlassTabBarState();
}

class _QGlassTabBarState extends State<_QGlassTabBar> with SingleTickerProviderStateMixin {
  static const _height = 68.0;
  static const _pad = QSpace.s2;
  static const _minLift = Duration(milliseconds: 700);

  late int _sel = widget.index;
  double _x = double.nan, _vx = 0, _tx = 0, _lift = 0, _vl = 0, _tl = 0, _cell = 0;
  bool _dragging = false, _landing = false, _moved = false;
  Duration _last = Duration.zero, _liftedAt = Duration.zero;
  final _clock = Stopwatch()..start();
  int? _pointer;
  double _startX = 0;
  late final Ticker _ticker = createTicker(_step);

  double _centre(int i) => (i + 0.5) * _cell;
  int _nearest(double px) => (px / _cell).floor().clamp(0, widget.items.length - 1);
  double _clamp(double px) => px.clamp(_centre(0), _centre(widget.items.length - 1));

  @override
  void didUpdateWidget(_QGlassTabBar old) {
    super.didUpdateWidget(old);
    if (widget.index != old.index && widget.index != _sel) _go(widget.index, notify: false);
  }

  @override
  void dispose() {
    _ticker.dispose();
    super.dispose();
  }

  void _select(int i, {bool notify = true}) {
    if (i == _sel) return;
    setState(() => _sel = i);
    if (notify) widget.onChanged?.call(i);
  }

  void _step(Duration elapsed) {
    final dt = math.min(0.032, (elapsed - _last).inMicroseconds / 1e6);
    _last = elapsed;
    final k = _dragging ? 900.0 : 110.0, c = 2 * math.sqrt(k) * (_dragging ? 1 : 0.76);
    const kl = 220.0;
    final cl = 2 * math.sqrt(kl) * 0.64;
    // small sub-steps keep the stiff drag spring stable when frames come late
    for (var left = dt; left > 1e-6; left -= 0.008) {
      final h = math.min(0.008, left);
      _vx += (-(_x - _tx) * k - _vx * c) * h;
      _x += _vx * h;
      _vl += (-(_lift - _tl) * kl - _vl * cl) * h;
      _lift += _vl * h;
    }
    if (_landing && (_x - _tx).abs() < 8 && _vx.abs() < 260 && _clock.elapsed - _liftedAt > _minLift) {
      _landing = false;
      _tl = 0;
    }
    final moving = _landing ||
        _dragging ||
        (_x - _tx).abs() > 0.2 ||
        _vx.abs() > 2 ||
        (_lift - _tl).abs() > 0.002 ||
        _vl.abs() > 0.01;
    if (!moving) {
      _settle();
      _ticker.stop();
    }
    setState(() {});
  }

  void _settle() {
    _x = _tx;
    _lift = _tl;
    _vx = _vl = 0;
  }

  void _kick() {
    if (_reduce(context)) {
      _tl = 0;
      _landing = false;
      setState(_settle);
      return;
    }
    if (!_ticker.isActive) {
      _last = Duration.zero; // a restarted ticker counts from zero again
      _ticker.start();
    }
  }

  void _lifted() => _liftedAt = _clock.elapsed;

  /// Without a finger (semantics tap, a new [QTabBar.index]): a small lift on the way.
  void _go(int i, {bool notify = true}) {
    _select(i, notify: notify);
    _tx = _centre(i);
    _tl = 0.6;
    _landing = true;
    _lifted();
    _liftedAt -= _minLift - const Duration(milliseconds: 220);
    _kick();
  }

  void _down(PointerDownEvent e) {
    if (_pointer != null || _cell == 0) return;
    _pointer = e.pointer;
    _startX = e.localPosition.dx;
    _moved = false;
    _dragging = true;
    _tl = 1;
    _landing = false;
    _lifted();
    _kick();
  }

  void _move(PointerMoveEvent e) {
    if (e.pointer != _pointer) return;
    if ((e.localPosition.dx - _startX).abs() > 4) _moved = true;
    if (!_moved) return;
    _tx = _clamp(e.localPosition.dx - _pad);
    _select(_nearest(_tx));
  }

  void _up(PointerEvent e, {required bool cancel}) {
    if (e.pointer != _pointer) return;
    _pointer = null;
    _dragging = false;
    if (!cancel) _select(_nearest(_moved ? _tx : e.localPosition.dx - _pad));
    _tx = _centre(_sel);
    _landing = true;
    _kick();
  }

  @override
  Widget build(BuildContext context) {
    final c = _colors(context);
    final dark = Theme.of(context).brightness == Brightness.dark;
    final barColor = dark ? c.surfaceRaised : c.ink;
    final iconColor = dark ? c.inkFaint : Color.lerp(c.ink, c.bg, 0.46)!;
    final selColor = dark ? c.ink : c.bg;
    final rim = dark ? Border.all(color: c.line) : null;
    final style = QText.callout.copyWith(fontSize: 12, height: 16 / 12, fontWeight: FontWeight.w600);
    final n = widget.items.length;

    Widget cells({required bool copy}) => Row(children: [
          for (var i = 0; i < n; i++)
            Expanded(
              child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                Icon(widget.items[i].icon, size: 22, color: copy || i == _sel ? selColor : iconColor),
                if (copy || i == _sel) ...[
                  const SizedBox(height: 2),
                  Text(widget.items[i].label, style: style.copyWith(color: selColor), maxLines: 1),
                ],
              ]),
            ),
        ]);

    return Listener(
      onPointerDown: _down,
      onPointerMove: _move,
      onPointerUp: (e) => _up(e, cancel: false),
      onPointerCancel: (e) => _up(e, cancel: true),
      child: Container(
        height: _height,
        padding: const EdgeInsets.symmetric(horizontal: _pad),
        decoration: BoxDecoration(
          color: barColor,
          borderRadius: BorderRadius.circular(QRadius.full),
          border: rim,
          boxShadow: const [
            BoxShadow(color: Color(0x3D000000), blurRadius: 32, offset: Offset(0, 14)),
            BoxShadow(color: Color(0x29000000), blurRadius: 6, offset: Offset(0, 2)),
          ],
        ),
        child: LayoutBuilder(builder: (context, box) {
          final width = box.maxWidth;
          _cell = width / n;
          if (_x.isNaN || (!_ticker.isActive && _x != _centre(_sel))) _x = _tx = _centre(_sel);
          const h = _height;
          final lift = _lift;
          final w = _cell - 10 + 50 * lift, hh = h - 16 + (h * 0.45 + 16) * lift;
          final speed = math.min(1.0, _vx.abs() / 2600);
          final sx = 1 + 0.22 * speed, sy = 1 - 0.14 * speed;
          final radius = Radius.circular(math.max(0, (h - 16) / 2 + 8 * lift));
          final left = _x - w / 2, top = (h - hh) / 2;
          final shadowLift = lift.clamp(0.0, 1.0);

          return Stack(clipBehavior: Clip.none, children: [
            Positioned.fill(
              child: Row(children: [
                for (var i = 0; i < n; i++)
                  Expanded(
                    child: Semantics(
                      button: true,
                      selected: i == _sel,
                      label: widget.items[i].label,
                      onTap: () => _go(i),
                      child: const SizedBox.expand(),
                    ),
                  ),
              ]),
            ),
            Positioned.fill(child: ExcludeSemantics(child: cells(copy: false))),
            // the drop: shadow underneath, then the lens with the magnified copy and the glass
            Positioned(
              left: left,
              top: top,
              width: math.max(0, w),
              height: math.max(0, hh),
              child: IgnorePointer(
                child: ExcludeSemantics(
                  child: Transform.scale(
                    scaleX: sx,
                    scaleY: sy,
                    child: Stack(clipBehavior: Clip.none, children: [
                      Positioned.fill(
                        child: DecoratedBox(
                          decoration: BoxDecoration(
                            borderRadius: BorderRadius.all(radius),
                            boxShadow: [
                              if (shadowLift > 0.01)
                                BoxShadow(
                                  color: Colors.black.withValues(alpha: 0.3 * shadowLift),
                                  blurRadius: 30 * shadowLift,
                                  offset: Offset(0, 14 * shadowLift),
                                ),
                            ],
                          ),
                        ),
                      ),
                      Positioned.fill(
                        child: ClipRRect(
                          borderRadius: BorderRadius.all(radius),
                          child: Transform.scale(
                            scale: 1 + 0.14 * lift,
                            child: Stack(clipBehavior: Clip.none, children: [
                              Positioned(
                                left: -left - _pad,
                                top: -top,
                                width: width + 2 * _pad,
                                height: h,
                                child: Container(
                                  padding: const EdgeInsets.symmetric(horizontal: _pad),
                                  decoration: BoxDecoration(
                                    color: barColor,
                                    borderRadius: BorderRadius.circular(QRadius.full),
                                    border: rim,
                                  ),
                                  child: cells(copy: true),
                                ),
                              ),
                            ]),
                          ),
                        ),
                      ),
                      Positioned.fill(child: CustomPaint(painter: _GlassPainter(lift: lift, radius: radius))),
                    ]),
                  ),
                ),
              ),
            ),
          ]);
        }),
      ),
    );
  }
}

/// The glass of the drop: rim, inner light and shade, a thin chromatic fringe, depth at the edges.
class _GlassPainter extends CustomPainter {
  _GlassPainter({required this.lift, required this.radius});
  final double lift;
  final Radius radius;

  @override
  void paint(Canvas canvas, Size size) {
    final l = lift.clamp(0.0, 1.0);
    final rect = Offset.zero & size;
    final rr = RRect.fromRectAndRadius(rect, radius);
    canvas.save();
    canvas.clipRRect(rr);
    // inner light, top left and a softer one bottom right
    canvas.drawRect(
      rect,
      Paint()
        ..shader = RadialGradient(
          center: const Alignment(-0.5, -1),
          radius: 0.9,
          colors: [Colors.white.withValues(alpha: 0.22 * l + 0.06), Colors.white.withValues(alpha: 0)],
        ).createShader(rect),
    );
    if (l > 0.01) {
      canvas.drawRect(
        rect,
        Paint()
          ..shader = RadialGradient(
            center: const Alignment(0.6, 1.2),
            radius: 0.7,
            colors: [Colors.white.withValues(alpha: 0.12 * l), Colors.white.withValues(alpha: 0)],
          ).createShader(rect),
      );
      // depth: a soft dark band inside the edge, heavier on the right
      canvas.drawRRect(
        rr.deflate(2),
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 6
          ..color = Colors.black.withValues(alpha: 0.22 * l)
          ..maskFilter = MaskFilter.blur(BlurStyle.normal, 5 + 4 * l),
      );
      // chromatic fringe: blue along the top right, warm along the bottom right
      final fringe = Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.5;
      canvas.save();
      canvas.clipRect(Rect.fromLTRB(size.width * 0.55, 0, size.width, size.height * 0.5));
      canvas.drawRRect(rr.deflate(1.5), fringe..color = const Color(0xFF50A5FF).withValues(alpha: 0.7 * l));
      canvas.restore();
      canvas.save();
      canvas.clipRect(Rect.fromLTRB(size.width * 0.55, size.height * 0.5, size.width, size.height));
      canvas.drawRRect(rr.deflate(1.5), fringe..color = const Color(0xFFFFAA5A).withValues(alpha: 0.55 * l));
      canvas.restore();
      // top-left highlight on the rim
      canvas.save();
      canvas.clipRect(Rect.fromLTRB(0, 0, size.width * 0.5, size.height * 0.5));
      canvas.drawRRect(
        rr.deflate(1.5),
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 1.5
          ..color = Colors.white.withValues(alpha: 0.8 * l),
      );
      canvas.restore();
    }
    canvas.restore();
    // the rim
    canvas.drawRRect(
      rr.deflate(0.5),
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1
        ..color = Colors.white.withValues(alpha: 0.18 + 0.55 * l),
    );
  }

  @override
  bool shouldRepaint(_GlassPainter old) => old.lift != lift || old.radius != radius;
}

class _RRectClipper extends CustomClipper<Path> {
  _RRectClipper(this.r);
  final RRect r;
  @override
  Path getClip(Size size) => Path()..addRRect(r);
  @override
  bool shouldReclip(_RRectClipper old) => old.r != r;
}

/// Opens a Quiete bottom sheet. It rises with ease-sheet and follows the finger 1:1; let go past
/// 100px (or with a flick) and it closes, otherwise it springs back. Give several [pages] to swipe
/// through them (a real PageView); the sheet's height follows the page in view as you swipe.
/// Inside a page, call `QSheetPager.of(context).next()` (or `.previous()`) to move.
Future<T?> showQSheet<T>(BuildContext context, {required List<Widget> pages}) {
  final c = _colors(context);
  return showModalBottomSheet<T>(
    context: context,
    isScrollControlled: true,
    enableDrag: false, // the body runs its own 1:1 drag
    backgroundColor: c.surfaceRaised,
    barrierColor: c.scrim,
    shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(QRadius.xl))),
    clipBehavior: Clip.antiAlias,
    sheetAnimationStyle: AnimationStyle(
      duration: QDur.gentle,
      reverseDuration: QDur.slow,
      curve: QCurves.sheet,
      reverseCurve: QCurves.sheet.flipped,
    ),
    builder: (context) => QGround(color: c.surfaceRaised, child: _QSheetBody(pages: pages)),
  );
}

class QSheetPager extends InheritedWidget {
  const QSheetPager({super.key, required this.next, required this.previous, required super.child});
  final VoidCallback next;
  final VoidCallback previous;
  static QSheetPager of(BuildContext context) => context.dependOnInheritedWidgetOfExactType<QSheetPager>()!;
  @override
  bool updateShouldNotify(QSheetPager oldWidget) => false;
}

class _QSheetBody extends StatefulWidget {
  const _QSheetBody({required this.pages});
  final List<Widget> pages;
  @override
  State<_QSheetBody> createState() => _QSheetBodyState();
}

class _QSheetBodyState extends State<_QSheetBody> with SingleTickerProviderStateMixin {
  static const _closeAt = 100.0;
  final PageController _pages = PageController();
  late final List<double?> _heights = List<double?>.filled(widget.pages.length, null);
  late final AnimationController _drag = AnimationController.unbounded(vsync: this);
  double _raw = 0; // finger travel since the drag began

  double get _pos => _pages.hasClients && _pages.position.haveDimensions ? (_pages.page ?? 0) : 0;

  void _go(int i) {
    final p = i.clamp(0, widget.pages.length - 1);
    _pages.animateToPage(p, duration: _reduce(context) ? const Duration(milliseconds: 1) : QDur.slow, curve: QCurves.glide);
  }

  void _measured(int i, double h) {
    if (mounted && _heights[i] != h) setState(() => _heights[i] = h);
  }

  double _heightAt(double pos) {
    final known = _heights.whereType<double>();
    final fallback = known.isEmpty ? 0.0 : known.first;
    final i = pos.floor().clamp(0, widget.pages.length - 1);
    final j = math.min(widget.pages.length - 1, i + 1);
    final f = (pos - i).clamp(0.0, 1.0);
    return lerpDouble(_heights[i] ?? fallback, _heights[j] ?? fallback, f)!;
  }

  @override
  void dispose() {
    _pages.dispose();
    _drag.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final c = _colors(context);
    final n = widget.pages.length;
    final pager = ClipRect(
      child: PageView(
        controller: _pages,
        children: [
          for (var i = 0; i < n; i++)
            OverflowBox(
              alignment: Alignment.topCenter,
              minHeight: 0,
              maxHeight: double.infinity,
              child: _Measure(
                onHeight: (h) => _measured(i, h),
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(QSpace.s5, 0, QSpace.s5, QSpace.s5),
                  child: widget.pages[i],
                ),
              ),
            ),
        ],
      ),
    );
    return QSheetPager(
      next: () => _go(_pos.round() + 1),
      previous: () => _go(_pos.round() - 1),
      child: SafeArea(
        top: false,
        child: GestureDetector(
          behavior: HitTestBehavior.translucent,
          onVerticalDragStart: (_) {
            _drag.stop();
            _raw = _drag.value;
          },
          onVerticalDragUpdate: (d) {
            _raw += d.delta.dy;
            _drag.value = _raw > 0 ? _raw : -math.sqrt(-_raw) * 2; // 1:1 down, a little give up
          },
          onVerticalDragEnd: (d) {
            final v = d.primaryVelocity ?? 0;
            if (_raw > _closeAt || v > 800) {
              Navigator.of(context).maybePop();
            } else {
              _drag.animateWith(SpringSimulation(const SpringDescription(mass: 1, stiffness: 320, damping: 28), _drag.value, 0, v));
            }
            _raw = 0;
          },
          child: AnimatedBuilder(
            animation: Listenable.merge([_drag, _pages]),
            child: pager,
            builder: (context, pager) {
              final pos = _pos;
              return Transform.translate(
                offset: Offset(0, _drag.value),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Container(
                      width: 72,
                      height: 4,
                      margin: const EdgeInsets.only(top: 14, bottom: 16),
                      decoration: BoxDecoration(
                        color: c.lineStrong.withValues(alpha: 0.6),
                        borderRadius: BorderRadius.circular(QRadius.full),
                      ),
                    ),
                    SizedBox(height: _heightAt(pos), child: pager),
                    if (n > 1)
                      Padding(
                        padding: const EdgeInsets.only(bottom: QSpace.s4),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            for (var i = 0; i < n; i++)
                              AnimatedContainer(
                                duration: QDur.base,
                                curve: QCurves.glide,
                                margin: const EdgeInsets.symmetric(horizontal: 3),
                                width: i == pos.round() ? 18 : 6,
                                height: 6,
                                decoration: BoxDecoration(
                                  color: i == pos.round() ? c.accentInk : c.lineStrong,
                                  borderRadius: BorderRadius.circular(QRadius.full),
                                ),
                              ),
                          ],
                        ),
                      ),
                  ],
                ),
              );
            },
          ),
        ),
      ),
    );
  }
}

/// Reports its child's laid-out height (after the frame), so the sheet can follow it.
class _Measure extends SingleChildRenderObjectWidget {
  const _Measure({required this.onHeight, required super.child});
  final ValueChanged<double> onHeight;
  @override
  RenderObject createRenderObject(BuildContext context) => _RenderMeasure(onHeight);
  @override
  void updateRenderObject(BuildContext context, _RenderMeasure renderObject) => renderObject.onHeight = onHeight;
}

class _RenderMeasure extends RenderProxyBox {
  _RenderMeasure(this.onHeight);
  ValueChanged<double> onHeight;
  double? _last;
  @override
  void performLayout() {
    super.performLayout();
    final h = size.height;
    if (h != _last) {
      _last = h;
      WidgetsBinding.instance.addPostFrameCallback((_) => onHeight(h));
    }
  }
}

/// A list of the last [max] items. Call [QBlurStackState.add] (through a GlobalKey) or use the
/// built-in add button: the new item flies out of the button to the bottom, the others slide
/// up, the oldest leaves upwards, each blurred along its own vertical speed.
class QBlurStack extends StatefulWidget {
  const QBlurStack({super.key, required this.itemBuilder, this.max = 3, this.rowHeight = 76, this.addLabel = 'Add'});
  /// Builds the content of item number [index] (counting every item ever added).
  final Widget Function(BuildContext context, int index) itemBuilder;
  final int max;
  final double rowHeight;
  final String addLabel;

  @override
  State<QBlurStack> createState() => QBlurStackState();
}

class _BlurItem {
  _BlurItem(this.index, this.controller);
  final int index;
  final AnimationController controller; // 0 -> 1: flight from the button to the first free slot
  double slot = 0; // target slot
  double fromSlot = 0; // slot when the last move started
  AnimationController? move; // slide to the new slot
  AnimationController? leave;
}

class QBlurStackState extends State<QBlurStack> with TickerProviderStateMixin {
  final _items = <_BlurItem>[];
  int _count = 0;

  void add() {
    final reduce = _reduce(context);
    if (_items.where((e) => e.leave == null).length >= widget.max) {
      final old = _items.firstWhere((e) => e.leave == null);
      old.leave = AnimationController(vsync: this, duration: QDur.slow)
        ..addListener(() => setState(() {}))
        ..forward().whenComplete(() {
          if (!mounted) return;
          setState(() => _items.remove(old));
          old.controller.dispose();
          old.move?.dispose();
          old.leave?.dispose();
        });
      var s = 0;
      for (final e in _items.where((e) => e.leave == null)) {
        e.fromSlot = _slotNow(e);
        e.slot = (s++).toDouble();
        e.move?.dispose();
        e.move = AnimationController(vsync: this, duration: QDur.slow)
          ..addListener(() => setState(() {}))
          ..forward();
      }
    }
    final live = _items.where((e) => e.leave == null).length;
    final item = _BlurItem(_count++, AnimationController(vsync: this, duration: reduce ? QDur.quick : QDur.gentle * 0.8))
      ..slot = live.toDouble()
      ..fromSlot = live.toDouble();
    item.controller
      ..addListener(() => setState(() {}))
      ..forward();
    setState(() => _items.add(item));
  }

  double _slotNow(_BlurItem e) {
    final m = e.move;
    if (m == null) return e.slot;
    return lerpDouble(e.fromSlot, e.slot, QCurves.settle.transform(m.value))!;
  }

  @override
  void dispose() {
    for (final e in _items) {
      e.controller.dispose();
      e.move?.dispose();
      e.leave?.dispose();
    }
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final c = _colors(context);
    final s = _shadows(context);
    final reduce = _reduce(context);
    final h = widget.rowHeight;
    return SizedBox(
      height: h * widget.max + 48,
      child: LayoutBuilder(builder: (context, box) {
        final btn = Offset(box.maxWidth - QSpace.s4 - 28, h * widget.max + 48 - 28);
        return Stack(children: [
          for (final e in _items)
            Builder(builder: (context) {
              final fly = QCurves.soft.transform(e.controller.value);
              final restY = _slotNow(e) * h;
              final startY = btn.dy - (h - 12) / 2;
              final startX = btn.dx - box.maxWidth / 2;
              var y = lerpDouble(startY, restY, fly)!;
              var dx = lerpDouble(startX, 0, fly)!;
              var scale = lerpDouble(0.2, 1, fly)!;
              var opacity = (e.controller.value * 3).clamp(0.0, 1.0);
              // speed estimate from the curve's slope: blur along the vertical motion
              double speed = 0;
              if (e.controller.isAnimating) {
                const k = 0.02;
                final a = QCurves.soft.transform((e.controller.value - k).clamp(0.0, 1.0));
                speed = ((fly - a) / k).abs() * (startY - restY).abs() / (QDur.gentle.inMilliseconds * 0.8);
              }
              if (e.move?.isAnimating ?? false) speed += h / QDur.slow.inMilliseconds;
              if (e.leave != null) {
                final l = QCurves.exit.transform(e.leave!.value);
                y -= h * 0.8 * l;
                opacity *= 1 - l;
                scale *= 1 - 0.06 * l;
                if (e.leave!.isAnimating) speed += h / QDur.slow.inMilliseconds;
              }
              final sigma = reduce ? 0.0 : math.min(14.0, speed * 9);
              Widget card = Container(
                height: h - 12,
                padding: const EdgeInsets.symmetric(horizontal: QSpace.s4),
                alignment: Alignment.centerLeft,
                decoration: BoxDecoration(
                  color: c.surface,
                  borderRadius: BorderRadius.circular(lerpDouble(QRadius.full, QRadius.lg, fly)!),
                  boxShadow: s.clay,
                ),
                child: widget.itemBuilder(context, e.index),
              );
              if (sigma > 0.3) card = ImageFiltered(imageFilter: ImageFilter.blur(sigmaX: 0, sigmaY: sigma), child: card);
              return Positioned(
                left: 0,
                right: 0,
                top: y,
                child: Opacity(
                  opacity: opacity,
                  child: Transform.translate(offset: Offset(dx, 0), child: Transform.scale(scale: scale, child: card)),
                ),
              );
            }),
          Positioned(
            right: QSpace.s4,
            bottom: 0,
            child: Semantics(
              button: true,
              label: widget.addLabel,
              child: QPressable(
                onTap: add,
                child: Container(
                  width: 56,
                  height: 56,
                  decoration: BoxDecoration(color: c.accent, shape: BoxShape.circle, boxShadow: s.clayAccent),
                  child: Icon(Icons.add_rounded, color: c.onAccent),
                ),
              ),
            ),
          ),
        ]);
      }),
    );
  }
}

/// Finish wave: the moment a big task ends. Call `key.currentState!.play(from: buttonKey)`: a soft
/// iridescent aura lights up on the button, then a wave rolls out of it over the whole [child],
/// setting off at once and gathering speed, with a pastel spectral edge on its front and a dark frosted
/// haze behind it. The [summary] lines then breathe in one by one. `reset()` fades it all out.
class QFinishWave extends StatefulWidget {
  const QFinishWave({super.key, required this.child, required this.summary, this.borderRadius = QRadius.lg});
  final Widget child;
  /// The lines of the summary, shown one after the other (on the haze: light text).
  final List<Widget> summary;
  final double borderRadius;

  @override
  State<QFinishWave> createState() => QFinishWaveState();
}

const _qIris = [
  Color(0xFFF6C3D8),
  Color(0xFFCFC6FF),
  Color(0xFFB8DFF2),
  Color(0xFFC3ECD6),
  Color(0xFFFBE0B6),
  Color(0xFFF6C3D8),
];

class QFinishWaveState extends State<QFinishWave> with TickerProviderStateMixin {
  static final _lead = QDur.instant; // the aura lights up a beat before the wave
  static final _travel = QDur.gentle * 1.9;
  late final AnimationController _wave = AnimationController(vsync: this, duration: _lead + _travel);
  late final AnimationController _aura = AnimationController(vsync: this, duration: const Duration(seconds: 6));
  late final AnimationController _summary = AnimationController(vsync: this, duration: QDur.slow + QDur.stagger * 16);
  late final AnimationController _leave = AnimationController(vsync: this, duration: const Duration(milliseconds: 360));
  final _box = GlobalKey();
  Offset _origin = Offset.zero;
  bool _active = false;

  double get _p {
    final lead = _lead.inMilliseconds / _wave.duration!.inMilliseconds;
    return ((_wave.value - lead) / (1 - lead)).clamp(0.0, 1.0);
  }

  @override
  void initState() {
    super.initState();
    _wave.addListener(() {
      if (_p > 0.62 && _summary.status == AnimationStatus.dismissed) _summary.forward();
    });
  }

  void play({GlobalKey? from}) {
    if (_active) return;
    final me = _box.currentContext?.findRenderObject() as RenderBox?;
    if (me == null) return;
    var o = me.size.center(Offset.zero);
    final f = from?.currentContext?.findRenderObject() as RenderBox?;
    if (f != null) o = me.globalToLocal(f.localToGlobal(f.size.center(Offset.zero)));
    setState(() {
      _origin = o;
      _active = true;
    });
    _leave.value = 0;
    _summary.value = 0;
    if (_reduce(context)) {
      _wave.value = 1;
      _summary.forward();
      return;
    }
    _aura.repeat();
    _wave.forward(from: 0);
  }

  Future<void> reset() async {
    if (!_active) return;
    await _leave.forward();
    if (!mounted) return;
    _aura.stop();
    _wave.value = 0;
    _summary.value = 0;
    _leave.value = 0;
    setState(() => _active = false);
  }

  @override
  void dispose() {
    _wave.dispose();
    _aura.dispose();
    _summary.dispose();
    _leave.dispose();
    super.dispose();
  }

  Widget _line(int i, Widget child) {
    final total = _summary.duration!.inMilliseconds;
    final start = (QDur.stagger.inMilliseconds * 2 * i) / total;
    final end = math.min(1.0, start + QDur.slow.inMilliseconds / total);
    final t = QCurves.soft.transform(((_summary.value - start) / (end - start)).clamp(0.0, 1.0));
    return Opacity(opacity: t, child: Transform.translate(offset: Offset(0, 12 * (1 - t)), child: child));
  }

  @override
  Widget build(BuildContext context) {
    return ClipRRect(
      borderRadius: BorderRadius.circular(widget.borderRadius),
      child: Stack(key: _box, children: [
        widget.child,
        if (_active)
          Positioned.fill(
            child: AnimatedBuilder(
              animation: Listenable.merge([_wave, _aura, _summary, _leave]),
              builder: (context, _) => LayoutBuilder(builder: (context, box) {
                final s = box.biggest, o = _origin;
                final far = [Offset.zero, Offset(s.width, 0), Offset(0, s.height), Offset(s.width, s.height)]
                    .map((k) => (k - o).distance)
                    .reduce(math.max);
                final p = _p;
                final e = 0.22 * p + 0.78 * p * p; // sets off at once, then gathers speed
                final r = _reduce(context) ? far + 400 : 16 + (far + 260 - 16) * e;
                final band = 22 + r * 0.14;
                final auraIn = QCurves.soft.transform(
                    (_wave.value * _wave.duration!.inMilliseconds / QDur.base.inMilliseconds).clamp(0.0, 1.0));
                return Opacity(
                  opacity: 1 - _leave.value,
                  child: Stack(children: [
                    Positioned.fill(
                      child: ClipPath(
                        clipper: _CircleClip(o, math.max(0, r - band * 0.5)),
                        child: BackdropFilter(
                          filter: ImageFilter.blur(sigmaX: 18, sigmaY: 18),
                          child: const ColoredBox(color: Color(0xA8120F0D)),
                        ),
                      ),
                    ),
                    Positioned.fill(
                      child: IgnorePointer(
                        child: CustomPaint(
                          painter: _WavePainter(
                            origin: o,
                            r: r,
                            band: band,
                            spin: _aura.value,
                            auraIn: auraIn,
                            ring: p < 1 && !_reduce(context),
                            dim: _summary.value,
                          ),
                        ),
                      ),
                    ),
                    Positioned.fill(
                      child: IgnorePointer(
                        ignoring: _summary.value < 0.3,
                        child: DefaultTextStyle.merge(
                          style: const TextStyle(color: Color(0xFFF6F2EA)),
                          textAlign: TextAlign.center,
                          child: Padding(
                            padding: const EdgeInsets.all(QSpace.s5),
                            child: Column(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [for (var i = 0; i < widget.summary.length; i++) _line(i, widget.summary[i])],
                            ),
                          ),
                        ),
                      ),
                    ),
                  ]),
                );
              }),
            ),
          ),
      ]),
    );
  }
}

class _CircleClip extends CustomClipper<Path> {
  _CircleClip(this.o, this.r);
  final Offset o;
  final double r;
  @override
  Path getClip(Size size) => Path()..addOval(Rect.fromCircle(center: o, radius: r));
  @override
  bool shouldReclip(_CircleClip old) => old.o != o || old.r != r;
}

class _WavePainter extends CustomPainter {
  _WavePainter({
    required this.origin,
    required this.r,
    required this.band,
    required this.spin,
    required this.auraIn,
    required this.ring,
    required this.dim,
  });
  final Offset origin;
  final double r, band, spin, auraIn, dim;
  final bool ring;

  @override
  void paint(Canvas canvas, Size size) {
    final turn = GradientRotation(spin * 2 * math.pi);
    if (ring && r > 1) {
      canvas.drawCircle(
        origin,
        math.max(0, r - band * 0.6),
        Paint()
          ..shader = SweepGradient(colors: _qIris, transform: turn).createShader(Rect.fromCircle(center: origin, radius: r))
          ..color = const Color(0xE6000000)
          ..style = PaintingStyle.stroke
          ..strokeWidth = band * 1.1
          ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 6)
          ..blendMode = BlendMode.screen,
      );
    }
    final seconds = spin * 6;
    final breathe = 0.5 - 0.5 * math.cos(2 * math.pi * seconds / 5.2);
    final radius = 100 * (0.2 + 0.8 * auraIn) * (1 + 0.18 * breathe);
    final alpha = 0.95 * auraIn * (1 - 0.42 * dim);
    if (alpha > 0.01) {
      canvas.drawCircle(
        origin,
        radius,
        Paint()
          ..shader = SweepGradient(colors: _qIris, transform: turn).createShader(Rect.fromCircle(center: origin, radius: radius))
          ..color = Color.fromRGBO(0, 0, 0, alpha)
          ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 26)
          ..blendMode = BlendMode.screen,
      );
    }
  }

  @override
  bool shouldRepaint(_WavePainter old) => true;
}

/// Breathe: the particle loader. A cloud of points on a slowly turning sphere that breathes in
/// and out (one breath every 4.2 s) while two ripples travel over it, drawn in depth layers in
/// [color] (accent-ink by default). Still with reduced motion.
class QBreathe extends StatefulWidget {
  const QBreathe({super.key, this.size = 160, this.color, this.spin = 1});
  final double size;
  final Color? color;
  /// Turning speed, times the calm default (the loading button uses 4.5).
  final double spin;
  @override
  State<QBreathe> createState() => _QBreatheState();
}

class _QBreatheState extends State<QBreathe> with SingleTickerProviderStateMixin {
  static const _hour = 3600;
  late final AnimationController _clock = AnimationController(vsync: this, duration: const Duration(seconds: _hour));
  Float32List _base = Float32List(0);

  void _build(int n) {
    final b = Float32List(n * 4);
    final golden = math.pi * (3 - math.sqrt(5));
    double hash(double v) => (math.sin(v) * 43758.5453) % 1.0;
    for (var i = 0; i < n; i++) {
      final y = 1 - (i + 0.5) / n * 2, rr = math.sqrt(1 - y * y), th = golden * i;
      final h = hash(i * 12.9898).abs(), j = hash(i * 78.233).abs();
      b[i * 4] = math.cos(th) * rr + (h - 0.5) * 0.03;
      b[i * 4 + 1] = y + (j - h) * 0.02;
      b[i * 4 + 2] = math.sin(th) * rr + (j - 0.5) * 0.03;
      b[i * 4 + 3] = 0.5 + h * 0.8;
    }
    _base = b;
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_reduce(context)) {
      _clock.stop();
    } else if (!_clock.isAnimating) {
      _clock.repeat();
    }
  }

  @override
  void dispose() {
    _clock.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final n = (widget.size * widget.size * 0.085).round().clamp(90, 3000);
    if (_base.length != n * 4) _build(n);
    return RepaintBoundary(
      child: SizedBox.square(
        dimension: widget.size,
        child: CustomPaint(
          painter: _BreathePainter(_clock, widget.color ?? _colors(context).accentInk, _base, _hour.toDouble(), widget.spin),
        ),
      ),
    );
  }
}

class _BreathePainter extends CustomPainter {
  _BreathePainter(this.clock, this.color, this.base, this.span, this.spin) : super(repaint: clock);
  final Animation<double> clock;
  final Color color;
  final Float32List base;
  final double span, spin;
  static const _layers = 9;

  @override
  void paint(Canvas canvas, Size size) {
    final t = clock.value * span, n = base.length ~/ 4;
    final w = size.width, h = size.height;
    final small = math.min(w, h) < 80, floor = small ? 0.35 : 0.1; // small clouds: bigger, brighter points
    final rad = math.min(w, h) * 0.33, dot = math.max(small ? 0.9 : 0.55, rad / 120);
    final inhale = 0.5 - 0.5 * math.cos(t * math.pi * 2 / 4.2);
    final swell = 1 + 0.09 * inhale, ripple = 0.06 + 0.09 * inhale, twist = 0.55 * math.sin(t * 0.45);
    final ay = t * 0.32 * spin, ax = 0.42 + 0.1 * math.sin(t * 0.27);
    final cy = math.cos(ay), sy = math.sin(ay), cx = math.cos(ax), sx = math.sin(ax);
    final buf = List.generate(_layers, (_) => Float32List(n * 2));
    final count = List.filled(_layers, 0);
    for (var i = 0; i < n; i++) {
      var x = base[i * 4], y = base[i * 4 + 1], z = base[i * 4 + 2];
      final d = swell +
          ripple * math.sin(2.6 * x + 1.5 * t) * math.cos(2.2 * y - 1.2 * t) +
          0.035 * math.sin(4.4 * z + 3.1 * y + 2.1 * t);
      x *= d * 1.08;
      y *= d * 0.9;
      z *= d;
      final tw = twist * y, ct = math.cos(tw), st = math.sin(tw);
      final xt = x * ct + z * st;
      z = z * ct - x * st;
      x = xt;
      final x1 = x * cy + z * sy, z1 = z * cy - x * sy;
      final y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
      final f = 3 / (3 - z2);
      final l = ((z2 + 1.2) / 2.4 * _layers).floor().clamp(0, _layers - 1);
      buf[l][count[l] * 2] = w / 2 + x1 * rad * f;
      buf[l][count[l] * 2 + 1] = h / 2 + y1 * rad * f;
      count[l]++;
    }
    for (var l = 0; l < _layers; l++) {
      if (count[l] == 0) continue;
      canvas.drawRawPoints(
        ui.PointMode.points,
        Float32List.sublistView(buf[l], 0, count[l] * 2),
        Paint()
          ..color = color.withValues(alpha: floor + (0.9 - floor) * l / (_layers - 1))
          ..strokeWidth = 2 * dot * (0.75 + 0.35 * l / (_layers - 1))
          ..strokeCap = StrokeCap.round,
      );
    }
    final mote = Paint();
    for (var m = 0; m < 14; m++) {
      final a = m * 2.39996 + t * 0.12, orb = rad * (1.32 + 0.08 * math.sin(t * 0.3 + m));
      mote.color = color.withValues(alpha: 0.15 + 0.25 * (0.5 + 0.5 * math.sin(t * 0.6 + m * 1.7)));
      canvas.drawCircle(Offset(w / 2 + math.cos(a) * orb * 1.06, h / 2 + math.sin(a) * orb * 0.86), dot * 0.9, mote);
    }
  }

  @override
  bool shouldRepaint(_BreathePainter old) => old.color != color || old.base != base || old.spin != spin;
}

/// Theme switch with a circular reveal. Wrap the app's content once, for example
/// `MaterialApp(builder: (context, child) => QThemeReveal(child: child!))`, then from a button:
/// `QThemeReveal.of(context).switchTo(() => setState(() => theme = gym), from: buttonKey)`.
/// The new theme opens as a circle out of the button (ease-fluid, dur-gentle x 0.8).
class QThemeReveal extends StatefulWidget {
  const QThemeReveal({super.key, required this.child});
  final Widget child;
  static QThemeRevealState of(BuildContext context) => context.findAncestorStateOfType<QThemeRevealState>()!;
  @override
  State<QThemeReveal> createState() => QThemeRevealState();
}

class QThemeRevealState extends State<QThemeReveal> with SingleTickerProviderStateMixin {
  final _boundary = GlobalKey();
  late final AnimationController _c = AnimationController(vsync: this, duration: QDur.gentle * 0.8);
  ui.Image? _old;
  Offset _origin = Offset.zero;

  /// Snapshots the screen, runs [apply] (which changes the theme) and reveals the new look.
  Future<void> switchTo(VoidCallback apply, {GlobalKey? from}) async {
    final rb = _boundary.currentContext?.findRenderObject() as RenderRepaintBoundary?;
    if (rb == null || _reduce(context) || _c.isAnimating) {
      apply();
      return;
    }
    final me = context.findRenderObject() as RenderBox;
    var o = me.size.center(Offset.zero);
    final f = from?.currentContext?.findRenderObject() as RenderBox?;
    if (f != null) o = me.globalToLocal(f.localToGlobal(f.size.center(Offset.zero)));
    final image = await rb.toImage(pixelRatio: MediaQuery.devicePixelRatioOf(context));
    if (!mounted) {
      image.dispose();
      return;
    }
    setState(() {
      _old = image;
      _origin = o;
    });
    apply();
    await _c.forward(from: 0);
    if (!mounted) return;
    setState(() {
      _old?.dispose();
      _old = null;
    });
  }

  @override
  void dispose() {
    _c.dispose();
    _old?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final old = _old;
    return Stack(children: [
      RepaintBoundary(key: _boundary, child: widget.child),
      if (old != null)
        Positioned.fill(
          child: IgnorePointer(
            child: LayoutBuilder(builder: (context, box) {
              final s = box.biggest, o = _origin;
              final far = [Offset.zero, Offset(s.width, 0), Offset(0, s.height), Offset(s.width, s.height)]
                  .map((k) => (k - o).distance)
                  .reduce(math.max);
              return AnimatedBuilder(
                animation: _c,
                builder: (context, _) => ClipPath(
                  clipper: _OutsideCircle(o, far * QCurves.fluid.transform(_c.value)),
                  child: RawImage(image: old, fit: BoxFit.fill),
                ),
              );
            }),
          ),
        ),
    ]);
  }
}

class _OutsideCircle extends CustomClipper<Path> {
  _OutsideCircle(this.o, this.r);
  final Offset o;
  final double r;
  @override
  Path getClip(Size size) => Path()
    ..fillType = PathFillType.evenOdd
    ..addRect(Offset.zero & size)
    ..addOval(Rect.fromCircle(center: o, radius: r));
  @override
  bool shouldReclip(_OutsideCircle old) => old.o != o || old.r != r;
}
