/* eslint-disable no-unused-vars */
;
import style from './style.module.scss';
import { useState } from "react";
import ToggleButton from './components/toggleButton';

// Note: `user` comes from the URL, courtesy of our router
const NotificationPage = () => {





    return (
        <div class={style.notificationPage}>
            <h1>Notification settings</h1>
            <div class={style.accountDetails}>
                <h2>Email subscriptions</h2>
                <div class={style.notificationHolder}>
                    <div class={style.notificationInfo}>
                        <div class={style.notificationTitle}>
                            <h3>Best price</h3>
                        </div>
                        <div class={style.notificationDescr}>
                            <p>Get special and best itineraries prices and mostly discounts</p>
                        </div>
                    </div>
                    <label for="checkbox" class={style.notificationBtnHolder}>
                        <input class={style.checkboxBtn} type="checkbox" id="checkbox" />
                    </label>
                </div>
                <div class={style.notificationHolder}>
                    <div class={style.notificationInfo}>
                        <div class={style.notificationTitle}>
                            <h3>Money-back notification</h3>
                        </div>
                        <div class={style.notificationDescr}>
                            <p>Get special and best itineraries prices and mostly discounts</p>
                        </div>
                    </div>
                    <label for="checkbox" class={style.notificationBtnHolder}>
                        <input class={style.checkboxBtn} type="checkbox" id="checkbox" />
                    </label>
                </div>
                <div class={style.notificationHolder}>
                    <div class={style.notificationInfo}>
                        <div class={style.notificationTitle}>
                            <h3>New itineraries</h3>
                        </div>
                        <div class={style.notificationDescr}>
                            <p>Get special and best itineraries prices and mostly discounts</p>
                        </div>
                    </div>
                    <label for="checkbox" class={style.notificationBtnHolder}>
                        <input class={style.checkboxBtn} type="checkbox" id="checkbox" />
                    </label>
                </div>
            </div>
        </div>
    );
}

export default NotificationPage;
