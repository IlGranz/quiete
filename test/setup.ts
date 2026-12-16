// Native modules Quiete draws with, replaced so components render under Jest.
jest.mock('expo-haptics', () => ({
  selectionAsync: jest.fn(() => Promise.resolve()),
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
  NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' },
}));

jest.mock('expo-blur', () => {
  const { View } = require('react-native');
  return { BlurView: View, BlurTargetView: View };
});

// Skia draws on a GPU canvas: components become plain views, and the Skia factory returns
// chainable stand-ins (paths, paints, recorders) that accept any call.
jest.mock('@shopify/react-native-skia', () => {
  const React = require('react');
  const { View } = require('react-native');
  const stub: any = new Proxy(function () {}, {
    get: (_t, key) => (key === 'then' ? undefined : key === Symbol.toPrimitive ? () => 0 : stub),
    apply: () => stub,
  });
  const view = (name: string) => {
    const C = ({ children }: { children?: React.ReactNode }) => React.createElement(View, { testID: `skia-${name}` }, children);
    C.displayName = name;
    return C;
  };
  const { makeMutable } = require('react-native-reanimated');
  return {
    Skia: stub,
    Canvas: view('Canvas'),
    Circle: view('Circle'),
    Group: view('Group'),
    Path: view('Path'),
    Picture: view('Picture'),
    BlurMask: view('BlurMask'),
    Image: view('Image'),
    Oval: view('Oval'),
    Shadow: view('Shadow'),
    useImage: () => null,
    FilterMode: { Nearest: 0, Linear: 1 },
    MipmapMode: { None: 0, Nearest: 1, Linear: 2 },
    SweepGradient: view('SweepGradient'),
    BlendMode: { SrcOver: 0, Plus: 1, Screen: 2, Multiply: 3 },
    PointMode: { Points: 0, Lines: 1, Polygon: 2 },
    StrokeCap: { Butt: 0, Round: 1, Square: 2 },
    useClock: () => makeMutable(0),
    vec: (x: number, y: number) => ({ x, y }),
  };
});
