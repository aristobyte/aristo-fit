import { render, screen } from '@testing-library/react-native';

import HomeScreen from '../app';

test('displays the Aristo Fit heading on the home screen', () => {
  render(<HomeScreen />);

  expect(screen.getByRole('header', { name: 'Aristo Fit' })).toBeVisible();
});
