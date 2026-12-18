import { render, screen } from '@testing-library/react';
import App from './App';

jest.mock('axios', () => ({
  get: jest.fn(() => Promise.resolve({ data: [] })),
  post: jest.fn(),
  put: jest.fn(),
  delete: jest.fn(),
}));

test('renders the dashboard', async () => {
  render(<App />);
  expect(screen.getByText(/My Tasks/i)).toBeInTheDocument();
  expect(await screen.findByText(/No tasks yet/i)).toBeInTheDocument();
});
