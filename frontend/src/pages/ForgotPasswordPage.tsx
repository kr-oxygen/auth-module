import { useState } from 'react';
import { Link as RouterLink } from 'react-router';
import {
  Box,
  Button,
  Container,
  Link,
  TextField,
  Typography,
} from '@mui/material';
import { useAuth } from '../contexts/useAuth';
import { ROUTES } from '../routes';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { forgotPassword } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await forgotPassword(email);
      setSubmitted(true);
    } catch (err: unknown) {
      const msg =
        err &&
        typeof err === 'object' &&
        'message' in err &&
        (err as { message: unknown }).message !== undefined
          ? (err as { message: string | string[] }).message
          : null;
      const message = Array.isArray(msg)
        ? msg.join(', ')
        : typeof msg === 'string'
          ? msg
          : 'Something went wrong';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <Container maxWidth='sm'>
        <Box sx={{ py: 4 }}>
          <Typography variant='h5' component='h1' gutterBottom>
            Check your email
          </Typography>
          <Typography color='text.secondary'>
            If an account exists for {email}, we&apos;ve sent a password reset
            link. Please check your inbox.
          </Typography>
          <Button
            component={RouterLink}
            to={ROUTES.SIGN_IN}
            variant='outlined'
            sx={{ mt: 3 }}
          >
            Back to sign in
          </Button>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth='sm'>
      <Box sx={{ py: 4 }}>
        <Typography variant='h4' component='h1' gutterBottom>
          Forgot password
        </Typography>
        <Typography color='text.secondary' sx={{ mb: 2 }}>
          Enter your email and we&apos;ll send you a link to reset your
          password.
        </Typography>

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label='Email'
            type='email'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            margin='normal'
            autoComplete='email'
          />
          {error && (
            <Typography color='error' sx={{ mt: 1 }}>
              {error}
            </Typography>
          )}
          <Button
            type='submit'
            fullWidth
            variant='contained'
            sx={{ mt: 3 }}
            disabled={submitting}
          >
            Send reset link
          </Button>
        </form>

        <Link
          component={RouterLink}
          to={ROUTES.SIGN_IN}
          sx={{ mt: 2, display: 'block' }}
        >
          Back to sign in
        </Link>
      </Box>
    </Container>
  );
}
