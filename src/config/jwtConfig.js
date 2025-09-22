import config from "../config/envConfig.js"

const key = () => {

  let secretKey;
  if (config.NODE_ENV == 'dev') {
    secretKey = config.DEV_JWT_SECRET_KEY
  } else {
    secretKey = config.PROD_JWT_SECRET_KEY
  }
  return secretKey;
}

export {
  key
}