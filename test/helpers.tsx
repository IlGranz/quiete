import React from 'react';
import { render } from '@testing-library/react-native';
import { QuieteProvider, type QThemeName } from 'quiete';

/** Renders inside the app's one QuieteProvider (testing-library 14: render is async). */
export async function renderQ(ui: React.ReactElement, theme: QThemeName = 'recipes', haptics = true) {
  const wrap = (el: React.ReactElement) => <QuieteProvider theme={theme} haptics={haptics}>{el}</QuieteProvider>;
  const r = await render(wrap(ui));
  return { ...r, rerender: (el: React.ReactElement) => r.rerender(wrap(el)) };
}
