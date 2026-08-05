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
