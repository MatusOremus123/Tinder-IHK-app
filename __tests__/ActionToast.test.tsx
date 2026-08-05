import {StyleSheet} from 'react-native';
import {render} from '@testing-library/react-native';
import ActionToast from '../src/components/ui/ActionToast';

test.each([
  ['saved' as const, 'Construction Worker saved', 'Saved'],
  ['removed' as const, 'Construction Worker removed', 'Removed'],
])('renders accessible %s feedback', async (kind, message, label) => {
  const screen = await render(
    <ActionToast feedback={{id: 1, kind, message}} />,
  );

  expect(screen.getByText(message)).toBeTruthy();
  expect(screen.getByLabelText(`${label}: ${message}`)).toBeTruthy();
});

test('keeps feedback clear of screen-specific bottom actions', async () => {
  const screen = await render(
    <ActionToast
      feedback={{
        id: 1,
        kind: 'saved',
        message: 'Construction Worker saved',
      }}
    />,
  );
  const toast = screen.getByLabelText(
    'Saved: Construction Worker saved',
  );

  const style = StyleSheet.flatten(toast.props.style);
  expect(style.top).toBe(64);
  expect(style.bottom).toBeUndefined();
});
