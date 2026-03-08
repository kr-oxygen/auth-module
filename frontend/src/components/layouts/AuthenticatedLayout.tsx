import { AppBar, Box, Button, Toolbar, Typography } from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import { type ReactNode } from 'react';
import { useAuth } from '../../contexts/useAuth';

export function AuthenticatedLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position='static'>
        <Toolbar>
          <Typography variant='h6' component='div' sx={{ flexGrow: 1 }}>
            Auth App
          </Typography>
          {user?.email && (
            <Typography variant='body2' sx={{ mr: 2 }}>
              {user.email}
            </Typography>
          )}
          <Button
            color='inherit'
            startIcon={<LogoutIcon />}
            onClick={() => void logout()}
          >
            Logout
          </Button>
        </Toolbar>
      </AppBar>
      <Box component='main' sx={{ p: 2 }}>
        {children}
      </Box>
    </Box>
  );
}
