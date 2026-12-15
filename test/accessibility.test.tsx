import { screen } from '@testing-library/react-native';
import { QBlurStack, QCard, QSkeleton, QStepper, QTopBar, QuieteProvider } from 'quiete';
import { Text } from 'react-native';
import { render } from '@testing-library/react-native';
import { renderQ } from './helpers';

describe('screen-reader words', () => {
  it('are Italian by default', async () => {
    await renderQ(<><QSkeleton rows={1} /><QTopBar title="Titolo" onBack={() => {}} /><QStepper label="porzioni" value={1} onChange={() => {}} /></>);
    expect(screen.getByLabelText('Caricamento')).toBeTruthy();
    expect(screen.getByLabelText('Indietro')).toBeTruthy();
    expect(screen.getByLabelText('Diminuisci porzioni')).toBeTruthy();
    expect(screen.getByLabelText('Aumenta porzioni')).toBeTruthy();
  });

  it('are translated once by the provider, and a prop still wins', async () => {
    await render(
      <QuieteProvider theme="recipes" strings={{ loading: 'Loading', back: 'Back', decrease: (w) => `Fewer ${w}`, increase: (w) => `More ${w}`, add: 'Add' }}>
        <QSkeleton rows={1} />
        <QTopBar title="Title" onBack={() => {}} backLabel="Go back" />
        <QStepper label="servings" value={1} onChange={() => {}} />
        <QBlurStack items={[]} onAdd={() => {}} />
      </QuieteProvider>,
    );
    expect(screen.getByLabelText('Loading')).toBeTruthy();
    expect(screen.getByLabelText('Go back')).toBeTruthy();
    expect(screen.getByLabelText('Fewer servings')).toBeTruthy();
    expect(screen.getByLabelText('More servings')).toBeTruthy();
    expect(screen.getByLabelText('Add')).toBeTruthy();
  });
});

describe('roles', () => {
  it('a pressable card is a button named by its title and meta', async () => {
    await renderQ(<QCard title="Cena" meta="20 min" onPress={() => {}}><Text>x</Text></QCard>);
    expect(screen.getByRole('button', { name: 'Cena, 20 min' })).toBeTruthy();
  });
  it('the skeleton says it is busy', async () => {
    await renderQ(<QSkeleton rows={2} />);
    expect(screen.getByRole('progressbar')).toHaveProp('accessibilityState', expect.objectContaining({ busy: true }));
  });
});
