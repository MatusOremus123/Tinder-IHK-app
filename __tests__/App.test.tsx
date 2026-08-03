/**
 * @format
 */

import {render} from '@testing-library/react-native';
import App from '../src/App';

// RNTL v14 renders asynchronously via React 19's concurrent renderer.
test('renders the brand header without crashing', async () => {
  const {getByText} = await render(<App />);
  expect(getByText('IHK')).toBeTruthy();
});
