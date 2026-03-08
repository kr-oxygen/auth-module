import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import {
  Box,
  Button,
  Container,
  Link,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import { Link as RouterLink } from 'react-router';
import { useAuth } from '../contexts/useAuth';
import { ROUTES } from '../routes';

type TabValue = 'sign-in' | 'sign-up';

export function SignInSignUpPage() {
  const location = useLocation();
  const isSignUp = location.pathname === ROUTES.SIGN_UP;
  const [tab, setTab] = useState<TabValue>(isSignUp ? 'sign-up' : 'sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [signIn401, setSignIn401] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSignIn401(false);
    setSubmitting(true);
    try {
      if (tab === 'sign-in') {
        await login(email, password);
      } else {
        await register(email, password);
      }
      setTimeout(() => navigate(ROUTES.HOME, { replace: true }), 0);
    } catch (err: unknown) {
      const statusCode =
        err &&
        typeof err === 'object' &&
        'statusCode' in err &&
        typeof (err as { statusCode: unknown }).statusCode === 'number'
          ? (err as { statusCode: number }).statusCode
          : undefined;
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
      if (tab === 'sign-in' && statusCode === 401) {
        setError('Invalid credentials.');
        setSignIn401(true);
      } else {
        setError(message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container maxWidth='sm'>
      <Box sx={{ py: 4 }}>
        <Typography variant='h4' component='h1' gutterBottom align='center'>
          {tab === 'sign-in' ? 'Sign in' : 'Sign up'}
        </Typography>

        <Tabs
          value={tab}
          onChange={(_, v) => {
            setTab(v as TabValue);
            setError(null);
            setSignIn401(false);
          }}
          sx={{ mb: 3 }}
        >
          <Tab label='Sign in' value='sign-in' />
          <Tab label='Sign up' value='sign-up' />
        </Tabs>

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
          <TextField
            fullWidth
            label='Password'
            type='password'
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            margin='normal'
            autoComplete={
              tab === 'sign-in' ? 'current-password' : 'new-password'
            }
            helperText={tab === 'sign-up' ? 'At least 8 characters' : undefined}
          />
          {error && (
            <Box sx={{ mt: 1 }}>
              <Typography color='error'>{error}</Typography>
              {tab === 'sign-in' && signIn401 && (
                <Typography sx={{ mt: 1 }}>
                  Don&apos;t have an account?{' '}
                  <Link
                    component="button"
                    type="button"
                    variant="body2"
                    onClick={() => {
                      setTab('sign-up');
                      setError(null);
                    }}
                    sx={{ cursor: 'pointer', verticalAlign: 'baseline' }}
                  >
                    Sign up
                  </Link>
                </Typography>
              )}
            </Box>
          )}
          <Button
            type='submit'
            fullWidth
            variant='contained'
            sx={{ mt: 3 }}
            disabled={submitting}
          >
            {tab === 'sign-in' ? 'Sign in' : 'Sign up'}
          </Button>
          {tab === 'sign-in' && (
            <Link
              component={RouterLink}
              to={ROUTES.FORGOT_PASSWORD}
              sx={{ mt: 2, display: 'block', textAlign: 'center' }}
            >
              Forgot password?
            </Link>
          )}
        </form>
      </Box>
    </Container>
  );
}
