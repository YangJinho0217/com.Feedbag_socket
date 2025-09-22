import dotenv from "dotenv";

dotenv.config();

export default {
    ENABLE_QUERY_LOG : process.env.ENABLE_QUERY_LOG,
    
    HOST : process.env.HOST,
    
    SERVER_PORT : process.env.SERVER_PORT,
    NODE_ENV : process.env.NODE_ENV,

    PG_USER : process.env.PG_USER,
    PG_PASSWORD : process.env.PG_PASSWORD,
    PG_HOST : process.env.PG_HOST,
    PG_PORT : process.env.PG_PORT,
    PG_DATABASE : process.env.PG_DATABASE,

    //search stat Scheme
    DEV_DB_SEARCH_STAT_SCHEME : process.env.DEV_DB_SEARCH_STAT_SCHEME,

    DEV_DB_HOST : process.env.DEV_DB_HOST, 
    DEV_DB_USER : process.env.DEV_DB_USER,
    DEV_DB_PASSWORD : process.env.DEV_DB_PASSWORD,
    DEV_DB_PORT : process.env.DEV_DB_PORT,
    DEV_DB_DATABASE : process.env.DEV_DB_DATABASE,

    PROD_DB_HOST : process.env.PROD_DB_HOST,

    AWS_BUCKET_NAME : process.env.AWS_BUCKET_NAME,
    AWS_ACCESS_KEY : process.env.AWS_ACCESS_KEY,
    AWS_SECRET_ACCESS_KEY : process.env.AWS_SECRET_ACCESS_KEY,
    AWS_REGION : process.env.AWS_REGION,

    DEV_JWT_SECRET_KEY : process.env.DEV_JWT_SECRET_KEY,
    PROD_JWT_SECRET_KEY : process.env.PROD_JWT_SECRET_KEY,

    LIKE_POINT : process.env.LIKE_POINT,
    LIKE_EXP : process.env.LIKE_EXP,
    COMMENT_POINT : process.env.COMMENT_POINT,
    COMMENT_EXP : process.env.COMMENT_EXP,

    USER_AES256_KEY : process.env.USER_AES256_KEY,
    USER_AES256_IV : process.env.USER_AES256_IV,

    POST_AES256_KEY : process.env.POST_AES256_KEY,
    POST_AES256_IV : process.env.POST_AES256_IV,

    EVENT_AES256_KEY : process.env.EVENT_AES256_KEY,
    EVENT_AES256_IV : process.env.EVENT_AES256_IV,

    COMMENT_AES256_KEY : process.env.COMMENT_AES256_KEY,
    COMMENT_AES256_IV : process.env.COMMENT_AES256_IV,

    ENCRYPT_TOPTEN_KEY : process.env.ENCRYPT_TOPTEN_KEY,

    APM_PRIVACY_URL : process.env.APM_PRIVACY_URL,
    APM_TERMS_URL : process.env.APM_TERMS_URL,

    SPORTS_AUTHENTICATION_KEY : process.env.SPORTS_AUTHENTICATION_KEY,
    SPORTS_API_BASEBALL_BASE_URL : process.env.SPORTS_API_BASEBALL_BASE_URL,
    SPORTS_API_BASKETBALL_BASE_URL : process.env.SPORTS_API_BASKETBALL_BASE_URL,
    SPORTS_API_SOCCER_BASE_URL : process.env.SPORTS_API_SOCCER_BASE_URL

}