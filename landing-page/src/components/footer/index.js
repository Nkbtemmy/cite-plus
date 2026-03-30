;
import { Link } from 'preact-router/match';
import style from './style.module.scss';

const Footer = () => (
    <footer>
        <div class={style.footerContainer}>
            <div class={style.footerLinks}>
                <ul>
                    <li><Link class={style.links} href="/">About CitePlus</Link></li>
                    <li><Link class={style.links} href="/">Itineraries</Link></li>
                    <li><Link class={style.links} href="/">Sites</Link></li>
                    <li><Link class={style.links} href="/">Sites</Link></li>
                    <li><Link class={style.links} href="/">Sites</Link></li>
                    <li><Link class={style.links} href="/">Sites</Link></li>
                </ul>
            </div>
            <div class={style.footerInfo}>
                <p>Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est eopksio laborum. Sed ut perspiciatis unde omnis istpoe natus error sit voluptatem</p>

            </div>
            <div class={style.copyRight}>
                <small>@2021 CitePlus. All rights reserved.</small>
            </div>
        </div>

    </footer>
);

export default Footer;
