/* eslint-disable object-shorthand */
/* eslint-disable quote-props */


// import { route } from 'preact-router';
// import { useState } from 'preact/hooks';



export const LoginHelper = async (props) => {
    const axios = require('axios');
    const email = props.email;
    const password = props.password;
    // const [userinfo, setUser] = useState([]);

    const user = { email, password }

    try {
        await axios.post("https://cite-plus-backend.herokuapp.com/api/v1/user/login",
            user

        )
            .then((res) => {
                console.log(res.data);
                // setUser(res.data);
                localStorage.setItem('user', JSON.stringify(res.data));
                return ("Welcome");

            })
            .catch((error) => {
                console.log(error.response.data.message)

                return (error.response.data.message);
                // route("/login");

            });

    } catch (error) {
        // console.error(error)
        return (error);

    }



}