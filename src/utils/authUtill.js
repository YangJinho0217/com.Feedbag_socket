

const createAuthCode = async () => {
    const max = 999999;
    const random_number = Math.floor(Math.random() * max).toString().padStart(6, '0');

    return random_number;
}

export {
    createAuthCode
}