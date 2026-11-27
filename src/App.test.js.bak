import { render, screen } from '@testing-library/react';
import { act } from 'react-dom/test-utils';
import App from './App';

// maplibre-gl is complex to run in jsdom test suite due to web workers and canvas,
// so we mock react-map-gl and maplibre-gl placeholders
jest.mock('react-map-gl', () => ({
  __esModule: true,
  default: () => <span>Mock Map</span>,
  Marker: () => <span>Mock Marker</span>,
  useMap: () => ({ current: { flyTo: jest.fn() } }),
}));

jest.mock('maplibre-gl', () => ({
  __esModule: true,
  default: {
    workerClass: null,
    Map: () => ({}),
  },
}));

test('renders application layout with welcome screen', async () => {
  // eslint-disable-next-line testing-library/no-unnecessary-act
  await act(async () => {
    render(<App />);
  });
  const welcomeEl = screen.getByText(/Welcome to/i);
  expect(welcomeEl).toBeInTheDocument();
});
