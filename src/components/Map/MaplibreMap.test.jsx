import React from 'react';
import { render, waitFor } from '@testing-library/react';
import MaplibreMap from './MaplibreMap';

const mockFlyTo = jest.fn();

jest.mock('react-map-gl', () => ({
  __esModule: true,
  default: ({ children }) => <div data-testid="mock-maplibre-map">{children}</div>,
  Marker: () => <div data-testid="mock-marker" />,
  useMap: () => ({
    current: {
      flyTo: mockFlyTo,
    },
  }),
}));

jest.mock('maplibre-gl', () => ({
  __esModule: true,
  default: {
    workerClass: null,
  },
}));

jest.mock('maplibre-gl/dist/maplibre-gl-csp-worker', () => ({
  __esModule: true,
  default: class {},
}));

jest.mock('notistack', () => ({
  useSnackbar: () => ({
    enqueueSnackbar: jest.fn(),
  }),
}));

describe('MaplibreMap - Snapping Regression Test', () => {
  beforeEach(() => {
    mockFlyTo.mockClear();
  });

  test('calls flyTo with [lng, lat] coordinates (GeoJSON standard) when map.snapTo is triggered', async () => {
    render(<MaplibreMap />);

    const testLat = -33.8688; // Sydney Latitude
    const testLng = 151.2093; // Sydney Longitude

    // Dispatches the map.snapTo custom event
    window.dispatchEvent(
      new CustomEvent('map.snapTo', {
        detail: { lat: testLat, lng: testLng },
      })
    );

    // Verifies that flyTo receives [longitude, latitude] in the center property
    await waitFor(() => {
      expect(mockFlyTo).toHaveBeenCalledTimes(1);
      expect(mockFlyTo).toHaveBeenCalledWith({
        center: [testLng, testLat],
        zoom: 14,
      });
    });
  });
});
