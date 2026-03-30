/* eslint-disable no-unused-vars */
;
import style from './style.module.scss';
import { useState } from "preact/hooks";

// Note: `user` comes from the URL, courtesy of our router
const AccountPage = ({ user }) => {

    const [legalName, setlegalName] = useState(false);
    const [displayName, setDisplayName] = useState(false);
    const [phone, setPhone] = useState(false);
    const [address, setAddress] = useState(false);
    const [gender, setGender] = useState(false);
    const [emailAddress, setEmailAddress] = useState(false);

    const ChangeEditState = () => {
        return setlegalName(!legalName);
    }

    const DetailHolder = (props) => {
        return (
            <div class={style.detailHolder}>
                <div class={style.detailHolderLeft}>
                    <div class={style.detailTop}>
                        <div class={style.detailTitle}>{props.title}</div>
                    </div>
                    <div class={style.detailName}>
                        <p>{props.value}</p>
                    </div>
                </div>
                <div class={style.detailHolderRight}>
                    <button onClick={() => ChangeEditState()}> Edit</button>
                </div>
            </div>
        );
    }
    const EditData = () => {
        return (
            <div class={style.detailHolder}>
                <div class={style.detailDescription}>
                    <h3>Legal name</h3>
                    <p>This is the name on your travel document, which could be a license or a passport.</p>
                </div>
                <div class={style.editUsername}>

                    <div class={style.formData}>
                        <div class={style.oneField}>
                            <label>Firstname</label>
                            <div class={style.inputHolder}>
                                <input type="text" placeholder="Firstname" value="Firstname" name="firstname" />
                            </div>
                        </div>
                        <div class={style.oneField}>
                            <label>Lastname</label>
                            <div class={style.inputHolder}>
                                <input type="text" placeholder="Lastname" value="Lastname" name="firstname" />
                            </div>
                        </div>
                    </div>
                    <div class={style.saveButton}>
                        <button onClick={() => ChangeEditState()}>Save</button>
                    </div>
                </div>
            </div>

        );
    }





    return (
        <div class={style.accountPage}>
            <h1>General settings</h1>
            <div class={style.accountDetails}>
                <h2>Account Details</h2>
                <div class={style.detailInfoHolder}>
                    {legalName === true ? <EditData /> : <DetailHolder title="Your Legal name" value={(user?.firstName && user?.lastName) ? `${user.firstName} ${user.lastName}` : "No name set"} />}
                    {displayName === true ? <EditData /> : <DetailHolder title="Display Name" value={user?.firstName || "No display name"} />}
                    {phone === true ? <EditData /> : <DetailHolder title="Email" value={user?.email || "no email provided"} />}
                    {address === true ? <EditData /> : <DetailHolder title="Address" value={user.address || "No address"} />}
                    {gender === true ? <EditData /> : <DetailHolder title="Phone" value="+3524589234" />}
                    {emailAddress === true ? <EditData /> : <DetailHolder title="Gender" value="Not Defined" />}
                </div>
            </div>


        </div>
    );
}

export default AccountPage;
