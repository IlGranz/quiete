import { useState } from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import { QDialog, QDivider, QProgress, QRadioGroup, QSelect, QSlider, QStack, QText } from 'quiete';
import { renderQ } from './helpers';

const options = [
  { value: 'a', label: 'Uno' },
  { value: 'b', label: 'Due' },
  { value: 'c', label: 'Tre', disabled: true },
];

describe('QRadioGroup', () => {
  it('reports the chosen value, not the one already on, and skips a disabled option', async () => {
    const onChange = jest.fn();
    await renderQ(<QRadioGroup label="Numero" options={options} value="a" onChange={onChange} />);
    expect(screen.getByRole('radio', { name: 'Uno' })).toHaveProp('accessibilityState', expect.objectContaining({ checked: true }));
    await fireEvent.press(screen.getByRole('radio', { name: 'Uno' }));
    expect(onChange).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('radio', { name: 'Due' }));
    expect(onChange).toHaveBeenCalledWith('b');
    await fireEvent.press(screen.getByRole('radio', { name: 'Tre' }));
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});

describe('QSlider', () => {
  it('exposes its value and moves by one step with the accessibility actions, within the range', async () => {
    const onChange = jest.fn();
    await renderQ(<QSlider label="Riposo" min={0} max={30} step={10} value={20} onChange={onChange} />);
    const el = screen.getByLabelText('Riposo');
    expect(el).toHaveProp('accessibilityValue', { min: 0, max: 30, now: 20 });
    await fireEvent(el, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
    expect(onChange).toHaveBeenLastCalledWith(30);
    await fireEvent(el, 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });
    expect(onChange).toHaveBeenLastCalledWith(10);
  });

  it('does not move when disabled', async () => {
    const onChange = jest.fn();
    await renderQ(<QSlider label="Riposo" value={5} onChange={onChange} disabled />);
    await fireEvent(screen.getByLabelText('Riposo'), 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('QProgress', () => {
  it('reports the percentage, clamped, and has no value when indeterminate', async () => {
    const { rerender } = await renderQ(<QProgress label="Sync" value={0.4} showValue />);
    expect(screen.getByRole('progressbar', { name: 'Sync' })).toHaveProp('accessibilityValue', { min: 0, max: 100, now: 40 });
    expect(screen.getByText('40%')).toBeTruthy();
    await rerender(<QProgress label="Sync" value={3} />);
    expect(screen.getByRole('progressbar', { name: 'Sync' })).toHaveProp('accessibilityValue', { min: 0, max: 100, now: 100 });
    await rerender(<QProgress label="Sync" />);
    expect(screen.getByRole('progressbar', { name: 'Sync' })).toHaveProp('accessibilityValue', { text: 'Sync' });
  });
});

describe('QSelect', () => {
  it('marks the chosen row, preserves metadata and skips disabled options', async () => {
    const change = jest.fn();
    await renderQ(<QSelect label="Esercizio" options={[...options, { value: 'd', label: 'Quattro', meta: 'Extra' }]} value="b" onChange={change} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Esercizio: Due' }));
    expect(screen.getByRole('radio', { name: 'Due', checked: true })).toBeTruthy();
    await fireEvent.press(screen.getByRole('radio', { name: 'Tre' }));
    expect(change).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('radio', { name: 'Quattro, Extra' }));
    expect(change).toHaveBeenCalledWith('d');
  });

  it('shows the placeholder, then the chosen label', async () => {
    const { rerender } = await renderQ(<QSelect label="Esercizio" options={options} value={null} onChange={() => {}} placeholder="Scegli" />);
    expect(screen.getByText('Scegli')).toBeTruthy();
    await rerender(<QSelect label="Esercizio" options={options} value="b" onChange={() => {}} placeholder="Scegli" />);
    expect(screen.getByRole('button', { name: 'Esercizio: Due' })).toBeTruthy();
  });

  it('shows the error text', async () => {
    await renderQ(<QSelect label="Giorno" options={options} value={null} onChange={() => {}} error="Scegli un giorno" />);
    expect(screen.getByText('Scegli un giorno')).toBeTruthy();
  });
});

describe('QDialog', () => {
  function Host({ onConfirm }: { onConfirm: () => void }) {
    const [open, setOpen] = useState(true);
    return <QDialog visible={open} onClose={() => setOpen(false)} title="Uscire?" message="I dati restano." confirmLabel="Esci" cancelLabel="Resta" onConfirm={onConfirm} />;
  }
  it('shows its texts and runs onConfirm', async () => {
    const onConfirm = jest.fn();
    await renderQ(<Host onConfirm={onConfirm} />);
    expect(screen.getByText('Uscire?')).toBeTruthy();
    expect(screen.getByText('I dati restano.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Esci' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
  it('leaves the cancel out when its label is empty', async () => {
    await renderQ(<QDialog visible onClose={() => {}} title="Fatto" cancelLabel="" confirmLabel="Ok" />);
    expect(screen.queryByRole('button', { name: 'Annulla' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Ok' })).toBeTruthy();
  });
});

describe('QText, QStack and QDivider', () => {
  it('render their content', async () => {
    await renderQ(
      <QStack gap={2} row>
        <QText variant="title2" tone="muted">Ciao</QText>
        <QDivider vertical />
        <QText numeric>12</QText>
      </QStack>,
    );
    expect(screen.getByText('Ciao')).toBeTruthy();
    expect(screen.getByText('12')).toBeTruthy();
  });
});
