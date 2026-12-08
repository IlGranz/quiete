// Quiete — Flutter widgets for the brand moves (written by hand, not generated).
// Needs quiete_theme.dart next to it. Each widget reads QColors / QShadows from the theme.
//
//   QGround        tells QField which color is behind it (bg by default, surface in cards)
//   QField         text field whose label rises letter by letter and stops on the border
//   QMorphButton   loading button: label -> spinner -> check or alert -> label
//   QMeltDelete    delete with confirmation; a close button melts out of its side
//   QSegment       segmented control; label colors swap exactly where the pill passes
//   showQSheet     bottom sheet with ease-sheet, drag to close, height springs to each page
//   QBlurStack     list whose items fly in from the add button, blurred along their motion
//   QGlassWave     a glass band sweeps the child into a haze under a summary card
import 'dart:math' as math;
import 'dart:ui' show ImageFilter, lerpDouble;

import 'package:flutter/material.dart';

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
        icon = SizedBox(
          key: const ValueKey('s'),
          width: 22,
          height: 22,
          child: CircularProgressIndicator(strokeWidth: 2.25, strokeCap: StrokeCap.round, color: fg),
        );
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

/// Delete with confirmation ("Melt"). The first tap arms it: the pill slides aside, turns dark
/// and reads [confirmLabel], while a round close button melts out of its side. [onConfirm] runs
/// on the second tap; the close button disarms it.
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

class _QMeltDeleteState extends State<QMeltDelete> with SingleTickerProviderStateMixin {
  late final AnimationController _c = AnimationController(vsync: this, duration: QDur.slow);
  bool get _armed => _c.status == AnimationStatus.forward || _c.status == AnimationStatus.completed;

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final c = _colors(context);
    final style = QText.callout.copyWith(fontWeight: FontWeight.w700);
    final dir = Directionality.of(context);
    double w(String s) => (TextPainter(text: TextSpan(text: s, style: style), textDirection: dir)..layout()).width;
    final pillW = math.max(120.0, math.max(w(widget.label), w(widget.confirmLabel)) + 48);
    const d = 52.0, gap = 8.0;
    final totalW = pillW + gap + d;

    return SizedBox(
      width: totalW,
      height: d,
      child: AnimatedBuilder(
        animation: _c,
        builder: (context, _) {
          final slide = QCurves.settle.transform(_c.value);
          final soft = QCurves.soft.transform(_c.value);
          final shift = (gap + d) / 2 * (1 - slide);
          final dotX = shift + (pillW - d) + (gap + d) * slide;
          final pillColor = Color.lerp(c.surface, c.ink, soft)!;
          // The join: a bridge between pill and dot that thins out as the dot leaves.
          final bridge = (1 - (slide - 0.35).abs() / 0.65).clamp(0.0, 1.0) * (_c.value > 0 ? 1 : 0);
          return Stack(
            clipBehavior: Clip.none,
            children: [
              if (bridge > 0)
                Positioned(
                  left: shift + pillW - d / 2,
                  top: d / 2 - 14 * bridge,
                  width: dotX - (shift + pillW - d / 2) + d / 2,
                  height: 28 * bridge,
                  child: DecoratedBox(
                    decoration: BoxDecoration(color: c.ink, borderRadius: BorderRadius.circular(QRadius.full)),
                  ),
                ),
              Positioned(
                left: dotX,
                top: 0,
                child: Opacity(
                  opacity: soft,
                  child: Transform.scale(
                    scale: 0.4 + 0.6 * slide,
                    child: Semantics(
                      button: true,
                      label: widget.cancelLabel,
                      child: QPressable(
                        onTap: () => _c.reverse(),
                        child: Container(
                          width: d,
                          height: d,
                          decoration: BoxDecoration(color: c.ink, shape: BoxShape.circle, boxShadow: _shadows(context).claySm),
                          child: Icon(Icons.close_rounded, size: 20, color: c.bg),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
              Positioned(
                left: shift,
                top: 0,
                child: Semantics(
                  button: true,
                  label: _armed ? widget.confirmLabel : widget.label,
                  child: QPressable(
                    onTap: () => _armed ? widget.onConfirm() : _c.forward(),
                    child: Container(
                      width: pillW,
                      height: d,
                      alignment: Alignment.center,
                      decoration: BoxDecoration(
                        color: pillColor,
                        borderRadius: BorderRadius.circular(QRadius.full),
                        boxShadow: _shadows(context).clay,
                      ),
                      child: Stack(alignment: Alignment.center, children: [
                        Opacity(
                          opacity: 1 - soft,
                          child: Transform.translate(
                            offset: Offset(0, -8 * soft),
                            child: Text(widget.label, style: style.copyWith(color: c.danger)),
                          ),
                        ),
                        Opacity(
                          opacity: soft,
                          child: Transform.translate(
                            offset: Offset(0, 8 * (1 - soft)),
                            child: Text(widget.confirmLabel, style: style.copyWith(color: c.bg)),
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

/// Fluid segmented control. The pill slides to the tapped cell and the labels change color
/// exactly where its edge passes (a second copy of the labels is clipped to the pill).
class QSegment extends StatefulWidget {
  const QSegment({super.key, required this.labels, this.initial = 0, this.onChanged, this.soft = false});
  final List<String> labels;
  final int initial;
  final ValueChanged<int>? onChanged;
  /// Raised surface pill instead of the accent one.
  final bool soft;

  @override
  State<QSegment> createState() => _QSegmentState();
}

class _QSegmentState extends State<QSegment> with SingleTickerProviderStateMixin {
  late int _index = widget.initial;
  late final AnimationController _c = AnimationController(vsync: this, duration: QDur.base, value: 1);
  late double _from = widget.initial.toDouble();

  void _select(int i) {
    if (i == _index) return;
    final current = _pos;
    setState(() { _from = current; _index = i; });
    _c.forward(from: 0);
    widget.onChanged?.call(i);
  }

  double get _pos => lerpDouble(_from, _index.toDouble(), QCurves.glide.transform(_c.value))!;

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final c = _colors(context);
    final s = _shadows(context);
    final n = widget.labels.length;
    final style = QText.callout.copyWith(fontSize: 14, fontWeight: FontWeight.w600);
    Widget row(Color color) => Row(children: [
          for (var i = 0; i < n; i++)
            Expanded(
              child: Center(child: Text(widget.labels[i], style: style.copyWith(color: color), maxLines: 1)),
            ),
        ]);

    return Container(
      height: 52,
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(color: c.surfaceSunken, borderRadius: BorderRadius.circular(QRadius.full)),
      child: LayoutBuilder(builder: (context, box) {
        final cell = box.maxWidth / n;
        return AnimatedBuilder(
          animation: _c,
          builder: (context, _) {
            final x = _pos * cell;
            final pill = RRect.fromLTRBR(x, 0, x + cell, box.maxHeight, const Radius.circular(QRadius.full));
            return Stack(children: [
              Positioned(
                left: x,
                top: 0,
                bottom: 0,
                width: cell,
                child: DecoratedBox(
                  decoration: BoxDecoration(
                    color: widget.soft ? c.surfaceRaised : c.accent,
                    borderRadius: BorderRadius.circular(QRadius.full),
                    boxShadow: widget.soft ? s.claySm : s.clayAccent,
                  ),
                ),
              ),
              Positioned.fill(child: row(c.inkMuted)),
              Positioned.fill(
                child: ClipPath(clipper: _RRectClipper(pill), child: row(widget.soft ? c.accentInk : c.onAccent)),
              ),
              Positioned.fill(
                child: Row(children: [
                  for (var i = 0; i < n; i++)
                    Expanded(
                      child: Semantics(
                        button: true,
                        selected: i == _index,
                        label: widget.labels[i],
                        child: GestureDetector(behavior: HitTestBehavior.opaque, onTap: () => _select(i)),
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

class _RRectClipper extends CustomClipper<Path> {
  _RRectClipper(this.r);
  final RRect r;
  @override
  Path getClip(Size size) => Path()..addRRect(r);
  @override
  bool shouldReclip(_RRectClipper old) => old.r != r;
}

/// Opens a Quiete bottom sheet: rises with ease-sheet, closes with a drag down or a tap on the
/// scrim. Give several [pages] to page through them; the sheet springs its height to each one.
/// Inside a page, call `QSheetPager.of(context).next()` (or `.previous()`) to move.
Future<T?> showQSheet<T>(BuildContext context, {required List<Widget> pages}) {
  final c = _colors(context);
  return showModalBottomSheet<T>(
    context: context,
    isScrollControlled: true,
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

class _QSheetBodyState extends State<_QSheetBody> {
  int _page = 0;
  int _dir = 1; // 1 = forward, -1 = back: which side the next page slides in from

  void _go(int i) {
    final p = i.clamp(0, widget.pages.length - 1);
    if (p == _page) return;
    setState(() { _dir = p > _page ? 1 : -1; _page = p; });
  }

  @override
  Widget build(BuildContext context) {
    final c = _colors(context);
    return QSheetPager(
      next: () => _go(_page + 1),
      previous: () => _go(_page - 1),
      child: SafeArea(
        top: false,
        child: GestureDetector(
          behavior: HitTestBehavior.translucent,
          onHorizontalDragEnd: (d) {
            final v = d.primaryVelocity ?? 0;
            if (v < -200) _go(_page + 1);
            if (v > 200) _go(_page - 1);
          },
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                width: 40,
                height: 5,
                margin: const EdgeInsets.only(top: QSpace.s3, bottom: QSpace.s2),
                decoration: BoxDecoration(color: c.lineStrong, borderRadius: BorderRadius.circular(QRadius.full)),
              ),
              // The height springs to the current page.
              ClipRect(
                child: AnimatedSize(
                  duration: QDur.slow,
                  curve: QCurves.settle,
                  alignment: Alignment.topCenter,
                  child: AnimatedSwitcher(
                    duration: QDur.slow,
                    switchInCurve: QCurves.glide,
                    switchOutCurve: QCurves.glide,
                    layoutBuilder: (current, previous) => Stack(
                      alignment: Alignment.topCenter,
                      children: [
                        for (final p in previous) Positioned(left: 0, right: 0, top: 0, child: p),
                        ?current,
                      ],
                    ),
                    transitionBuilder: (child, a) {
                      final incoming = child.key == ValueKey(_page);
                      final from = Offset(incoming ? _dir.toDouble() : -_dir.toDouble(), 0);
                      return SlideTransition(
                        position: Tween(begin: from, end: Offset.zero).animate(a),
                        child: FadeTransition(opacity: a, child: child),
                      );
                    },
                    child: KeyedSubtree(
                      key: ValueKey(_page),
                      child: Padding(
                        padding: const EdgeInsets.fromLTRB(QSpace.s5, QSpace.s2, QSpace.s5, QSpace.s5),
                        child: widget.pages[_page],
                      ),
                    ),
                  ),
                ),
              ),
              if (widget.pages.length > 1)
                Padding(
                  padding: const EdgeInsets.only(bottom: QSpace.s4),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      for (var i = 0; i < widget.pages.length; i++)
                        AnimatedContainer(
                          duration: QDur.base,
                          curve: QCurves.glide,
                          margin: const EdgeInsets.symmetric(horizontal: 3),
                          width: i == _page ? 18 : 6,
                          height: 6,
                          decoration: BoxDecoration(
                            color: i == _page ? c.accentInk : c.lineStrong,
                            borderRadius: BorderRadius.circular(QRadius.full),
                          ),
                        ),
                    ],
                  ),
                ),
            ],
          ),
        ),
      ),
    );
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

/// Glass wave: call `key.currentState!.sweep()` when a task is finished. A glass band crosses the
/// [child] from left to right and leaves it frosted; [summary] then breathes in on top.
/// `reset()` clears the haze.
class QGlassWave extends StatefulWidget {
  const QGlassWave({super.key, required this.child, required this.summary});
  final Widget child;
  final Widget summary;

  @override
  State<QGlassWave> createState() => QGlassWaveState();
}

class QGlassWaveState extends State<QGlassWave> with TickerProviderStateMixin {
  late final AnimationController _wave = AnimationController(vsync: this, duration: QDur.gentle * 1.4);
  late final AnimationController _haze = AnimationController(vsync: this, duration: QDur.slow, value: 1);

  void sweep() {
    _haze.value = 1;
    _wave.forward(from: 0);
  }

  void reset() => _haze.reverse().whenComplete(() {
        _wave.value = 0;
        _haze.value = 1;
      });

  @override
  void dispose() {
    _wave.dispose();
    _haze.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final c = _colors(context);
    final reduce = _reduce(context);
    return ClipRRect(
      borderRadius: BorderRadius.circular(QRadius.lg),
      child: AnimatedBuilder(
        animation: Listenable.merge([_wave, _haze]),
        builder: (context, _) {
          final t = reduce ? (_wave.value > 0 ? 1.0 : 0.0) : QCurves.soft.transform(_wave.value);
          final shown = _wave.value > 0;
          final cardT = ((_wave.value - 0.6) / 0.4).clamp(0.0, 1.0);
          return LayoutBuilder(builder: (context, box) {
            final w = box.maxWidth;
            final edge = lerpDouble(-0.15 * w, 1.25 * w, t)!; // x of the glass edge
            return Stack(children: [
              widget.child,
              if (shown)
                Positioned.fill(
                  child: Opacity(
                    opacity: _haze.value,
                    child: ClipRect(
                      clipper: _LeftOf(edge),
                      child: BackdropFilter(
                        filter: ImageFilter.blur(sigmaX: 9, sigmaY: 9),
                        child: Container(color: c.bg.withValues(alpha: 0.46)),
                      ),
                    ),
                  ),
                ),
              if (shown && _wave.isAnimating)
                Positioned(
                  left: edge - 18,
                  top: 0,
                  bottom: 0,
                  width: 22,
                  child: DecoratedBox(
                    decoration: BoxDecoration(
                      gradient: LinearGradient(colors: [
                        c.surfaceRaised.withValues(alpha: 0),
                        c.surfaceRaised.withValues(alpha: 0.8),
                        c.surfaceRaised.withValues(alpha: 0),
                      ]),
                    ),
                  ),
                ),
              if (shown)
                Positioned.fill(
                  child: Center(
                    child: Opacity(
                      opacity: QCurves.soft.transform(cardT) * _haze.value,
                      child: Transform.translate(
                        offset: Offset(0, 12 * (1 - QCurves.soft.transform(cardT))),
                        child: IgnorePointer(ignoring: cardT < 1, child: widget.summary),
                      ),
                    ),
                  ),
                ),
            ]);
          });
        },
      ),
    );
  }
}

class _LeftOf extends CustomClipper<Rect> {
  _LeftOf(this.x);
  final double x;
  @override
  Rect getClip(Size size) => Rect.fromLTWH(0, 0, x.clamp(0, size.width), size.height);
  @override
  bool shouldReclip(_LeftOf old) => old.x != x;
}
