
import crypto from "crypto";
import { STATUS_OK, STATUS_FAILED } from "../middlewares/resultMiddleware.js";
import { logger } from "../utils/logUtill.js";
import { StatusCodes } from "http-status-codes";
import config from "../config/envConfig.js";

const hashPassowrd = (value) => {

    try {
        let data = {};
        // 패스워드 해시 키 랜덤 생성 (DB 저장)
        const salt_hash_key = crypto.randomBytes(16).toString('hex');

        const hash_password = crypto.createHash('sha512').update(value + salt_hash_key).digest('hex');

        data.salt_hash_key = salt_hash_key;
        data.hash_password = hash_password

        return { status: STATUS_OK, data: data};
    } catch(error) {
        logger.error(`WebServer - ERROR: ${error.message} (stack: ${error.stack})`);

        return {
            status: STATUS_FAILED,
            error: { code: error?.status || StatusCodes.INTERNAL_SERVER_ERROR, msg: error?.message || error },
        };

    }
}

// 내부 공백 제거 함수
function normalizeBase64(str) {
  let s = String(str ?? '').trim();

  // 공백 → +
  s = s.replace(/ /g, '+');

  // URL-safe base64 → 표준 base64
  s = s.replace(/-/g, '+').replace(/_/g, '/');

  // 패딩 보정
  const pad = s.length % 4;
  if (pad) s += '='.repeat(4 - pad);

  return s;
}

const getHashPassword = (password, db_hash_key, db_password) => {
    try {

        // 패스워드 DB Hash Key로 암호화 진행
        const db_salt_hash_key = db_hash_key;
        const hash_password = db_password;
        
        const new_hash_password = crypto.createHash('sha512').update(password + db_salt_hash_key).digest('hex');

        if(hash_password == new_hash_password) {
            return { status : STATUS_OK, data : 'hash_success'};
        } else {
            return { status : STATUS_FAILED, data : 'hash_failed'};
        }
    } catch(error) {
        logger.error(`WebServer - ERROR: ${error.message} (stack: ${error.stack})`);

        return {
            status: STATUS_FAILED,
            error: { code: error?.status || StatusCodes.INTERNAL_SERVER_ERROR, msg: error?.message || error },
        };
    }
}

const decryptUserId = (id) => {

    try {

        const key = Buffer.from(config.USER_AES256_KEY, 'base64');
        const iv = Buffer.from(config.USER_AES256_IV, 'base64');

        if (key.length !== 32 || iv.length !== 16) {
            throw new Error(`Invalid key or IV length: key(${key.length}), iv(${iv.length})`);
        }

        // 🔓 복호화
        let plaintext = String(id);
        // const base64Encoded = String(id).trim();
        const encryptedData = Buffer.from(plaintext, 'base64');
        const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
        let decrypted = decipher.update(encryptedData);
        decrypted = Buffer.concat([decrypted, decipher.final()]);

        // 🔓 복호화 결과:
        let result_decrypt = decrypted.toString('utf8');
        let user_id = parseInt(result_decrypt);

        return user_id;
    } catch(error) {
        logger.error(`WebServer - ERROR: ${error.message} (stack: ${error.stack})`);

        return {
            status: STATUS_FAILED,
            error: { code: error?.status || StatusCodes.INTERNAL_SERVER_ERROR, msg: error?.message || error },
        };
    }
}

const encryptUserId = (id) => {

    try {
        const key = Buffer.from(config.USER_AES256_KEY, 'base64');
        const iv = Buffer.from(config.USER_AES256_IV, 'base64');

        if (key.length !== 32 || iv.length !== 16) {
            throw new Error(`Invalid key or IV length: key(${key.length}), iv(${iv.length})`);
        }

        const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
        let encrypted = cipher.update(id.toString());
        encrypted = Buffer.concat([encrypted, cipher.final()]);

        // Base64 인코딩해서 문자열로 반환
        const encryptedBase64 = encrypted.toString('base64');
        return encryptedBase64;

    } catch (error) {
        logger.error(`WebServer - Encrypt ERROR: ${error.message} (stack: ${error.stack})`);
        return null;
    }
}


// const decryptPostId = (id) => {

//     try {

//         const key = Buffer.from(config.POST_AES256_KEY, 'base64');
//         const iv = Buffer.from(config.POST_AES256_IV, 'base64');

//         if (key.length !== 32 || iv.length !== 16) {
//             throw new Error(`Invalid key or IV length: key(${key.length}), iv(${iv.length})`);
//         }

//         // 🔓 복호화
//         let plaintext = String(id);
//         // const base64Encoded = String(id).trim();
//         const encryptedData = Buffer.from(plaintext, 'base64');
//         const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
//         let decrypted = decipher.update(encryptedData);
//         decrypted = Buffer.concat([decrypted, decipher.final()]);

//         // 🔓 복호화 결과:
//         let result_decrypt = decrypted.toString('utf8');
//         let user_id = parseInt(result_decrypt);

//         return user_id;
//     } catch(error) {
//         logger.error(`WebServer - ERROR: ${error.message} (stack: ${error.stack})`);

//         return {
//             status: STATUS_FAILED,
//             error: { code: error?.status || StatusCodes.INTERNAL_SERVER_ERROR, msg: error?.message || error },
//         };
//     }
// }

const decryptPostId = (id) => {

    try {
        const key = Buffer.from(config.POST_AES256_KEY, 'base64');
        const iv  = Buffer.from(config.POST_AES256_IV, 'base64');

        const b64 = normalizeBase64(id);
        const encrypted = Buffer.from(b64, 'base64');

        if (encrypted.length % 16 !== 0) {
            throw new Error(`Invalid ciphertext length: ${encrypted.length}, must be multiple of 16`);
        }

        const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
        const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);

        return parseInt(decrypted.toString('utf8'), 10);

    } catch (error) {
        logger.error(`Decrypt ERROR: ${error.message} (stack: ${error.stack})`);
        return null;
    }

};

const encryptPostId = (id) => {

    try {
        const key = Buffer.from(config.POST_AES256_KEY, 'base64');
        const iv = Buffer.from(config.POST_AES256_IV, 'base64');

        if (key.length !== 32 || iv.length !== 16) {
            throw new Error(`Invalid key or IV length: key(${key.length}), iv(${iv.length})`);
        }

        const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
        let encrypted = cipher.update(id.toString());
        encrypted = Buffer.concat([encrypted, cipher.final()]);

        // Base64 인코딩해서 문자열로 반환
        const encryptedBase64 = encrypted.toString('base64');
        return encryptedBase64;

    } catch (error) {
        logger.error(`WebServer - Encrypt ERROR: ${error.message} (stack: ${error.stack})`);
        return null;
    }
}

const decryptCommentId = (id) => {

    try {
        const key = Buffer.from(config.COMMENT_AES256_KEY, 'base64');
        const iv  = Buffer.from(config.COMMENT_AES256_IV, 'base64');

        const b64 = normalizeBase64(id);
        const encrypted = Buffer.from(b64, 'base64');

        if (encrypted.length % 16 !== 0) {
            throw new Error(`Invalid ciphertext length: ${encrypted.length}, must be multiple of 16`);
        }

        const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
        const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);

        return parseInt(decrypted.toString('utf8'), 10);

    } catch (error) {
        logger.error(`Decrypt ERROR: ${error.message} (stack: ${error.stack})`);
        return null;
    }

};

// const decryptCommentId = (id) => {

//     try {

//         const key = Buffer.from(config.COMMENT_AES256_KEY, 'base64');
//         const iv = Buffer.from(config.COMMENT_AES256_IV, 'base64');

//         if (key.length !== 32 || iv.length !== 16) {
//             throw new Error(`Invalid key or IV length: key(${key.length}), iv(${iv.length})`);
//         }

//         // 🔓 복호화
//         let plaintext = String(id);
//         // const base64Encoded = String(id).trim();
//         const encryptedData = Buffer.from(plaintext, 'base64');
//         const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
//         let decrypted = decipher.update(encryptedData);
//         decrypted = Buffer.concat([decrypted, decipher.final()]);

//         // 🔓 복호화 결과:
//         let result_decrypt = decrypted.toString('utf8');
//         let user_id = parseInt(result_decrypt);

//         return user_id;
//     } catch(error) {
//         logger.error(`WebServer - ERROR: ${error.message} (stack: ${error.stack})`);

//         return {
//             status: STATUS_FAILED,
//             error: { code: error?.status || StatusCodes.INTERNAL_SERVER_ERROR, msg: error?.message || error },
//         };
//     }
// }

const encryptCommentId = (id) => {

    try {
        const key = Buffer.from(config.COMMENT_AES256_KEY, 'base64');
        const iv = Buffer.from(config.COMMENT_AES256_IV, 'base64');

        if (key.length !== 32 || iv.length !== 16) {
            throw new Error(`Invalid key or IV length: key(${key.length}), iv(${iv.length})`);
        }

        const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
        let encrypted = cipher.update(id.toString());
        encrypted = Buffer.concat([encrypted, cipher.final()]);

        // Base64 인코딩해서 문자열로 반환
        const encryptedBase64 = encrypted.toString('base64');
        return encryptedBase64;

    } catch (error) {
        logger.error(`WebServer - Encrypt ERROR: ${error.message} (stack: ${error.stack})`);
        return null;
    }
}

const decryptEventId = (id) => {

    try {
        const key = Buffer.from(config.EVENT_AES256_KEY, 'base64');
        const iv  = Buffer.from(config.EVENT_AES256_IV, 'base64');

        const b64 = normalizeBase64(id);
        const encrypted = Buffer.from(b64, 'base64');

        if (encrypted.length % 16 !== 0) {
            throw new Error(`Invalid ciphertext length: ${encrypted.length}, must be multiple of 16`);
        }

        const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
        const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);

        return parseInt(decrypted.toString('utf8'), 10);

    } catch (error) {
        logger.error(`Decrypt ERROR: ${error.message} (stack: ${error.stack})`);
        return null;
    }

};

// const decryptEventId = (id) => {

//     try {

//         const key = Buffer.from(config.EVENT_AES256_KEY, 'base64');
//         const iv = Buffer.from(config.EVENT_AES256_IV, 'base64');

//         if (key.length !== 32 || iv.length !== 16) {
//             throw new Error(`Invalid key or IV length: key(${key.length}), iv(${iv.length})`);
//         }

//         // 🔓 복호화
//         let plaintext = String(id);
//         // const base64Encoded = String(id).trim();
//         const encryptedData = Buffer.from(plaintext, 'base64');
//         const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
//         let decrypted = decipher.update(encryptedData);
//         decrypted = Buffer.concat([decrypted, decipher.final()]);

//         // 🔓 복호화 결과:
//         let result_decrypt = decrypted.toString('utf8');
//         let user_id = parseInt(result_decrypt);

//         return user_id;
//     } catch(error) {
//         logger.error(`WebServer - ERROR: ${error.message} (stack: ${error.stack})`);

//         return {
//             status: STATUS_FAILED,
//             error: { code: error?.status || StatusCodes.INTERNAL_SERVER_ERROR, msg: error?.message || error },
//         };
//     }
// }

const encryptEventId = (id) => {

    try {
        const key = Buffer.from(config.EVENT_AES256_KEY, 'base64');
        const iv = Buffer.from(config.EVENT_AES256_IV, 'base64');

        if (key.length !== 32 || iv.length !== 16) {
            throw new Error(`Invalid key or IV length: key(${key.length}), iv(${iv.length})`);
        }

        const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
        let encrypted = cipher.update(id.toString());
        encrypted = Buffer.concat([encrypted, cipher.final()]);

        // Base64 인코딩해서 문자열로 반환
        const encryptedBase64 = encrypted.toString('base64');
        return encryptedBase64;

    } catch (error) {
        logger.error(`WebServer - Encrypt ERROR: ${error.message} (stack: ${error.stack})`);
        return null;
    }
}


export {
    hashPassowrd,
    getHashPassword,

    decryptUserId,
    encryptUserId,

    decryptPostId,
    encryptPostId,

    decryptCommentId,
    encryptCommentId,

    decryptEventId,
    encryptEventId
}