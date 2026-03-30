;
import { Link } from 'preact-router/match';
import { useEffect } from 'preact/hooks';
import style from './style.module.scss';
// Note: `user` comes from the URL, courtesy of our router
const DashHeader = (props) => {

    useEffect(() => {
        console.log(props.user?.metadata?.lastSignInTime);
        return () => {
            return;
        };
    }, [props]);
    return (
        <div class={style.dashboardHeader}>
            <div class={style.userInfo}>
                <div class={style.userInfoLeftSection}>
                    <div class={style.userWelcomeText}>
                        <h1>Hello, <span>{props?.user?.displayName}</span></h1>
                    </div>
                    <div class={style.userAccountInfo}>
                        <div class={style.userEmailHolder}>
                            <div class={style.emailInfo}>
                                <h3>Account Email</h3>
                                <p>{props?.user?.email}</p>
                            </div>
                        </div>
                        <div class={style.userAddressHolder}>
                            <div class={style.addressInfo}>
                                <h3>Address</h3>
                                <p>+25078890101</p>
                            </div>
                        </div>

                    </div>

                </div>
                <div class={style.userInfoRightSection}>
                    <div class={style.userInfoProfileImg} >
                        <img src={`${props?.user?.photoURL}`} alt="" />
                    </div>
                    <div class={style.editPictureHolder}>
                        <button>
                            <img src="../../../../assets/images/pencil.png" alt="" />
                        </button>
                    </div>
                </div>
            </div>
            <div class={style.dashNavBar}>
                <nav>
                    <Link activeClassName={style.active} href="/dashboard">Dashboard</Link>
                    <Link activeClassName={style.active} href="/account">Account Management</Link>
                    <Link activeClassName={style.active} href="/saved"> Saved</Link>
                    <Link activeClassName={style.active} href="/notification"> Notification</Link>
                </nav>

            </div>
        </div>
    );
}

export default DashHeader;
