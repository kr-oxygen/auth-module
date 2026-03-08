import { Route, Routes } from 'react-router';
import { AuthenticatedTemplate } from './components/templates/AuthenticatedTemplate';
import { UnauthenticatedTemplate } from './components/templates/UnauthenticatedTemplate';
import { AuthenticatedLayout } from './components/layouts/AuthenticatedLayout';
import { AuthenticatedHomePage } from './pages/AuthenticatedHomePage';
import { SignInSignUpPage } from './pages/SignInSignUpPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { ROUTES } from './routes';

export function AppRoutes() {
  return (
    <Routes>
      <Route
        path={ROUTES.HOME}
        element={
          <AuthenticatedTemplate>
            <AuthenticatedLayout>
              <AuthenticatedHomePage />
            </AuthenticatedLayout>
          </AuthenticatedTemplate>
        }
      />
      <Route
        path={ROUTES.SIGN_IN}
        element={
          <UnauthenticatedTemplate>
            <SignInSignUpPage />
          </UnauthenticatedTemplate>
        }
      />
      <Route
        path={ROUTES.SIGN_UP}
        element={
          <UnauthenticatedTemplate>
            <SignInSignUpPage />
          </UnauthenticatedTemplate>
        }
      />
      <Route
        path={ROUTES.FORGOT_PASSWORD}
        element={
          <UnauthenticatedTemplate>
            <ForgotPasswordPage />
          </UnauthenticatedTemplate>
        }
      />
      <Route
        path={ROUTES.RESET_PASSWORD}
        element={
          <UnauthenticatedTemplate>
            <ResetPasswordPage />
          </UnauthenticatedTemplate>
        }
      />
    </Routes>
  );
}
