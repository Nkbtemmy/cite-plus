;
import { route } from 'preact-router';
import { useEffect } from 'preact/hooks';
import { useAuth } from '../context/AuthContext';
import AccountPage from './components/account';
import DashboardPage from './components/dashboard';
import DashHeader from './components/header';
import NotificationPage from './components/notification';
import style from './style.module.scss';
// Note: `user` comes from the URL, courtesy of our router
const Dashboard = (props) => {
    const { currentUser } = useAuth();
    useEffect(() => {

        if (!currentUser) { localStorage.setItem('citeplus_redirect', window.location.pathname); route("/login"); }
        // console.log(currentUser)
        return () => {
            console.log("")
        }
    }, [])
    return (
        <div class={style.dashboard}>
            <div>
                <DashHeader user={currentUser} />
                <div class={style.componentsHolder}>
                    {props.path == "/dashboard" ? <div><DashboardPage /></div> : null}
                    {props.path == "/account" ? <div><AccountPage user={currentUser} /></div> : null}
                    {props.path == "/saved" ? <div>saved</div> : null}
                    {props.path == "/notification" ? <div> <NotificationPage /> </div> : null}
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
