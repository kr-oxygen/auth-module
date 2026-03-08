import { BrowserRouter } from 'react-router';
import { FetchConfigProvider } from './providers/api/FetchConfigProvider';
import { AuthTokenProvider } from './providers/api/AuthTokenProvider';
import { AuthProvider } from './contexts/AuthContext';
import { AppRoutes } from './AppRoutes';
import { Container } from '@mui/material';

function App() {
  return (
    <FetchConfigProvider>
      <AuthTokenProvider>
        <AuthProvider>
          <Container maxWidth='sm'>
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </Container>
        </AuthProvider>
      </AuthTokenProvider>
    </FetchConfigProvider>
  );
}

export default App;
