import { logger } from '../utils/logUtill.js';
import db from '../config/sequelize.js';
import { getDatetime } from '../utils/dateUtill.js';

const getClientIp = (req) => {
    const forwarded = req.headers['x-forwarded-for']; // 클라이언트가 프록시를 통과할 경우
    if (forwarded) {
        // 프록시 헤더에는 여러 IP가 ','로 구분되어 있을 수 있으므로 첫 번째 값을 사용
        return forwarded.split(',')[0];
    }

    // 프록시를 거치지 않은 경우, req.connection.remoteAddress로 IP를 확인
    return req.connection.remoteAddress || req.socket.remoteAddress || req.connection.socket.remoteAddress;
};

const logInfo = async(label, data, req) => {
    try {
        const clientIp = getClientIp(req);
        logger.info(`Call IP : ${clientIp} == ${label} :`, { message: JSON.stringify(data, null, 2) });
    } catch (error) {
        // console.log(error);
    }
}

const logWarn = async(label, data, req) => {
    try {
        logger.warn(`Call IP : ${getClientIp(req)} == ${label} :`, { message: JSON.stringify(data, null, 2) });
    } catch(error) {
        // console.log(error);
    }
}

const logError = async(label, data, req) =>{

    try {
        logger.error(`Call IP : ${getClientIp(req)} == ${label} : `, { message: JSON.stringify(data, null, 2) });
    } catch(error) {
        // console.log(error);
    }
    // logger.error(`Call IP : ${getClientIp(req)} == ${label} : `, { message: JSON.stringify(data, null, 2) });
}

const dbInsertLog = async(action) => {

    logger.info(`INSERT DB LOG : ${action} ${getDatetime()}`);
    await db.query(
        `INSERT INTO log (info) 
        VALUES (?)`, {
            replacements : [`INSERT DB Log : ${action} ${getDatetime()}`],
            type : 'INSERT'
        }
    );
}

const dbInsertLogAdmin = async(action) => {

    logger.info(`INSERT DB LOG : ${action} ${getDatetime()}`);
    await db.query(
        `INSERT INTO admin_log (info) 
        VALUES (?)`, {
            replacements : [`INSERT DB Log : ${action} ${getDatetime()}`],
            type : 'INSERT'
        }
    );
}

export {
    logInfo,
    logWarn,
    logError,
    dbInsertLog,
    dbInsertLogAdmin
}