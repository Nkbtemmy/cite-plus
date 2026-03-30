;
import style from './style.module.scss';

const ToggleButton = () => {
    return (
        <div class={style.toggleButton}>
            <label class={style.switch}>
                <input type="checkbox" />
                <span class={style.slider}>
                    .
                </span>
            </label>
        </div>
    );
}
export default ToggleButton;