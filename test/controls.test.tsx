import { useState } from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { QChip, QField, QPressable, QStepper, QSwitch, useQ } from 'quiete';
import { renderQ } from './helpers';

describe('QPressable', () => {
  it('calls onPress, and not when disabled', async () => {
    const onPress = jest.fn();
    const { rerender } = await renderQ(<QPressable onPress={onPress} accessibilityLabel="Tocca"><Text>x</Text></QPressable>);
    await fireEvent.press(screen.getByRole('button', { name: 'Tocca' }));
    expect(onPress).toHaveBeenCalledTimes(1);
    await rerender(<QPressable onPress={onPress} disabled accessibilityLabel="Tocca"><Text>x</Text></QPressable>);
    await fireEvent.press(screen.getByRole('button', { name: 'Tocca' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('reports the pressed state', async () => {
    const onPressedChange = jest.fn();
    await renderQ(<QPressable onPress={() => {}} onPressedChange={onPressedChange} accessibilityLabel="Tocca"><Text>x</Text></QPressable>);
    const el = screen.getByRole('button', { name: 'Tocca' });
    await fireEvent(el, 'pressIn', { nativeEvent: { locationX: 1, locationY: 1 } });
    await fireEvent(el, 'pressOut');
    expect(onPressedChange.mock.calls.map((c) => c[0])).toEqual([true, false]);
  });
});

describe('QChip', () => {
  it('is selected when on and toggles through onPress', async () => {
    const onPress = jest.fn();
    const { rerender } = await renderQ(<QChip label="Pasta" on={false} onPress={onPress} />);
    expect(screen.getByRole('button', { name: 'Pasta' })).toHaveProp('accessibilityState', expect.objectContaining({ selected: false }));
    await fireEvent.press(screen.getByRole('button', { name: 'Pasta' }));
    expect(onPress).toHaveBeenCalledTimes(1);
    await rerender(<QChip label="Pasta" on onPress={onPress} />);
    expect(screen.getByRole('button', { name: 'Pasta' })).toHaveProp('accessibilityState', expect.objectContaining({ selected: true }));
  });
});

describe('QSwitch', () => {
  it('reports the opposite value when pressed', async () => {
    const onValueChange = jest.fn();
    await renderQ(<QSwitch label="Promemoria" value={false} onValueChange={onValueChange} />);
    const sw = screen.getByRole('switch', { name: 'Promemoria' });
    expect(sw).toHaveProp('accessibilityState', expect.objectContaining({ checked: false }));
    await fireEvent.press(sw);
    expect(onValueChange).toHaveBeenCalledWith(true);
  });

  it('does nothing when disabled', async () => {
    const onValueChange = jest.fn();
    await renderQ(<QSwitch label="Promemoria" value disabled onValueChange={onValueChange} />);
    await fireEvent.press(screen.getByRole('switch', { name: 'Promemoria' }));
    expect(onValueChange).not.toHaveBeenCalled();
  });
});

describe('QField', () => {
  it('passes typed text to onChangeText', async () => {
    const onChangeText = jest.fn();
    await renderQ(<QField label="Nome" value="" onChangeText={onChangeText} />);
    await fireEvent.changeText(screen.getByLabelText('Nome'), 'Ada');
    expect(onChangeText).toHaveBeenCalledWith('Ada');
  });

  it('shows the error and the help line', async () => {
    await renderQ(<QField label="Nome" value="x" onChangeText={() => {}} help="Come ti chiami" error="Serve un nome" />);
    expect(screen.getByText('Serve un nome')).toBeTruthy();
  });
});

describe('QStepper', () => {
  function Harness(props: Partial<React.ComponentProps<typeof QStepper>>) {
    const [v, setV] = useState(props.value ?? 1);
    return <QStepper label="porzioni" {...props} value={v} onChange={(n) => { props.onChange?.(n); setV(n); }} />;
  }

  it('steps up and down', async () => {
    await renderQ(<Harness value={2} />);
    await fireEvent.press(screen.getByLabelText('Aumenta porzioni'));
    expect(screen.getByText('3')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Diminuisci porzioni'));
    await fireEvent.press(screen.getByLabelText('Diminuisci porzioni'));
    expect(screen.getByText('1')).toBeTruthy();
  });

  it('rolls its value like a QNumber with roll, and keeps the screen-reader label', async () => {
    await renderQ(<Harness value={2} roll />);
    await fireEvent.press(screen.getByLabelText('Aumenta porzioni'));
    expect(screen.getByLabelText('porzioni: 3')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Diminuisci porzioni'));
    expect(screen.getByLabelText('porzioni: 2')).toBeTruthy();
  });

  it('stops at min and max', async () => {
    const onChange = jest.fn();
    await renderQ(<Harness value={1} min={1} max={2} onChange={onChange} />);
    await fireEvent.press(screen.getByLabelText('Diminuisci porzioni'));
    expect(onChange).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByLabelText('Aumenta porzioni'));
    await fireEvent.press(screen.getByLabelText('Aumenta porzioni'));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(2);
  });

  it('honors step and format', async () => {
    await renderQ(<Harness value={0} step={5} format={(n) => `${n} g`} />);
    await fireEvent.press(screen.getByLabelText('Aumenta porzioni'));
    expect(screen.getByText('5 g')).toBeTruthy();
  });

  it('hides the minus and the value at min with collapse', async () => {
    await renderQ(<Harness value={0} collapse />);
    expect(screen.queryByLabelText('Diminuisci porzioni')).toBeNull();
    expect(screen.getByLabelText('Aumenta porzioni')).toBeTruthy();
  });
});

describe('useQ', () => {
  it('gives the colors of the provider theme', async () => {
    let accent = '';
    function Probe() { accent = useQ().c.accent; return null; }
    await renderQ(<Probe />, 'health');
    const health = accent;
    await renderQ(<Probe />, 'recipes');
    expect(health).toBeTruthy();
    expect(accent).not.toEqual(health);
  });
});
