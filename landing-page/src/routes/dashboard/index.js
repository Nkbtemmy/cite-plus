import { route } from 'preact-router';
import { useEffect } from 'preact/hooks';
import { useAuth } from '../context/AuthContext';
import AccountPage from './components/account';
import DashboardPage from './components/dashboard';
import DashHeader from './components/header';
import NotificationPage from './components/notification';
import SavedPage from './components/saved';
import style from './style.module.scss';

const Dashboard = (props) => {
  const { currentUser } = useAuth();

  useEffect(() => {
    if (!currentUser) {
      localStorage.setItem('citeplus_redirect', window.location.pathname);
      route('/login');
    }
  }, [currentUser]);

  if (!currentUser) {
    return <div class={style.dashboard}><div class={style.redirecting}>Redirecting to login…</div></div>;
  }

  return (
    <div class={style.dashboard}>
      <div class={style.shell}>
        <DashHeader user={currentUser} currentPath={props.path} />
        <main class={style.content}>
          {props.path === '/bookings'     && <DashboardPage />}
          {props.path === '/account'      && <AccountPage user={currentUser} />}
          {props.path === '/saved'        && <SavedPage />}
          {props.path === '/notification' && <NotificationPage />}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
