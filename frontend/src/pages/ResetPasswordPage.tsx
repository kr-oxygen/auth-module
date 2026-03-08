import { useState } from 'react';
import { Link as RouterLink, useSearchParams } from 'react-router';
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

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const tokenFromUrl = searchParams.get('token') ?? '';
  const [newPassword, setNewPassword] = useState('');
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { resetPassword } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenFromUrl) {
      setError('Missing reset token. Use the link from your email.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await resetPassword(tokenFromUrl, newPassword);
      setSuccess(true);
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

  if (success) {
    return (
      <Container maxWidth='sm'>
        <Box sx={{ py: 4 }}>
          <Typography variant='h5' component='h1' gutterBottom>
            Password reset
          </Typography>
          <Typography color='text.secondary'>
            Your password has been reset. You can now sign in with your new
            password.
          </Typography>
          <Button
            component={RouterLink}
            to={ROUTES.SIGN_IN}
            variant='contained'
            sx={{ mt: 3 }}
          >
            Sign in
          </Button>
        </Box>
      </Container>
    );
  }

  if (!tokenFromUrl) {
    return (
      <Container maxWidth='sm'>
        <Box sx={{ py: 4 }}>
          <Typography variant='h5' component='h1' gutterBottom>
            Invalid link
          </Typography>
          <Typography color='text.secondary'>
            This reset link is invalid or has expired. Please request a new
            password reset.
          </Typography>
          <Button
            component={RouterLink}
            to={ROUTES.FORGOT_PASSWORD}
            variant='outlined'
            sx={{ mt: 3 }}
          >
            Forgot password
          </Button>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth='sm'>
      <Box sx={{ py: 4 }}>
        <Typography variant='h4' component='h1' gutterBottom>
          Reset password
        </Typography>
        <Typography color='text.secondary' sx={{ mb: 2 }}>
          Enter your new password below.
        </Typography>

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label='New password'
            type='password'
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            margin='normal'
            autoComplete='new-password'
            helperText='At least 8 characters'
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
            Reset password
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
