import { Image, type ImageSourcePropType, type ImageStyle, type StyleProp } from 'react-native';

/** A family mascot (or an illustration) from design-system/assets/Mascots/. Pass the image of the
 *  one pose the screen needs, so an app bundles only its own family:
 *  `<QMascot source={require('quiete/assets/Mascots/gym/weights-idle.png')} size={116} />`.
 *  `size` is the width in dp; `ratio` is width / height (1 for the 1024 px poses, 4 / 3 for the
 *  1200 x 900 empty-state illustrations). The image keeps its shape: no crop and no tint.
 *  It is decorative by default (the title or text beside it says the state); with `label` it is
 *  an image for screen readers. */
export function QMascot({ source, size = 120, ratio = 1, label, style }: {
  source: ImageSourcePropType;
  size?: number;
  ratio?: number;
  label?: string;
  style?: StyleProp<ImageStyle>;
}) {
  return (
    <Image
      source={source}
      resizeMode="contain"
      accessible={!!label}
      accessibilityRole={label ? 'image' : undefined}
      accessibilityLabel={label}
      importantForAccessibility={label ? 'yes' : 'no-hide-descendants'}
      style={[{ width: size, aspectRatio: ratio }, style]}
    />
  );
}
