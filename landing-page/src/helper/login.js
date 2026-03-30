/* eslint-disable object-shorthand */
/* eslint-disable quote-props */


export const LoginHelper = async (props) => {
    const axios = require('axios');
    const email = props.email;
    const password = props.password;
    console.log("Function Called", `${email}`, `${password}`);
    let data = JSON.stringify({
        "email": `${email}`,
        "password": `${password}`
    });
    console.log(data);

    let config = {
        method: 'post',
        url: 'https://cite-plus-backend.herokuapp.com/api/v1/user/login?email',
        headers: {
            'Content-Type': 'application/json'
        },
        data: data
    };

    await axios(config)
        .then((response) => {
            // setUserInfo({ res });
            console.log(JSON.stringify(response.data.user));
        })
        .catch((error) => {
            console.log(error);
        });

}