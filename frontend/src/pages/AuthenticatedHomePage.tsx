import { Box, Container, Typography } from '@mui/material';
import { useAuth } from '../contexts/useAuth';

export function AuthenticatedHomePage() {
  const { user } = useAuth();

  return (
    <Container maxWidth='md'>
      <Box sx={{ py: 4 }}>
        <Typography variant='h4' component='h1' gutterBottom>
          Welcome{user?.email ? `, ${user.email}` : ''}
        </Typography>
        <Typography color='text.secondary'>
          You&apos;re signed in. Use the app bar to sign out.
        </Typography>
      </Box>
    </Container>
  );
}
