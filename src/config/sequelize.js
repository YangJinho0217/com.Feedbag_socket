import { logger } from "../utils/logUtill.js";
import config from "./envConfig.js"
import { Sequelize, QueryTypes } from "sequelize";
import { format } from 'sql-formatter';

// yagsill 서버 배포 할 때
// let SET_DB_HOST = config.PROD_DB_HOST;
// 회사에서 사용할 때
let SET_DB_HOST = config.DEV_DB_HOST;

let databaseObj = new Sequelize(config.DEV_DB_DATABASE, config.DEV_DB_USER, config.DEV_DB_PASSWORD, {
    logging: (sql, queryObj) => {
        try {
            if (config.ENABLE_QUERY_LOG === 'true') {
                // // 1. 접두사 제거
                const cleanedSql = sql.replace(/^Executing\s*\(.*?\):\s*/i, '').trim();

                // 2. 쿼리 포맷팅 (테스트용 쿼리는 생략)
                if (!/^SELECT\s+1(\s*\+\s*1)?\s*(AS\s+\w+)?;?$/i.test(cleanedSql)) {
                    const formattedSQL = format(cleanedSql, { language: 'mysql' });
                    // logger.info(`===================== [SQL] START\n${formattedSQL}`);
                    // logger.info(`===================== [SQL] END`);
                    logger.verbose('==================== [SQL QUERY] =====================');
                    logger.verbose(`\n${formattedSQL}`);
                    logger.verbose('=======================================================\n');
                } else {
                    logger.verbose(`===================== [SQL]\n${cleanedSql}`); // 테스트 쿼리는 그냥 출력
                }

                // 3. 바인딩 파라미터
                if (queryObj?.bind) {
                    logger.verbose(`[Bind Params] ${JSON.stringify(queryObj.bind)}`);
                }
            }

            if (config.ENABLE_QUERY_LOG === 'true') {
                // 1. 접두사 제거
                const cleanedSql = sql.replace(/^Executing\s*\(.*?\):\s*/i, '').trim();

                // ✅ 2. INSERT 쿼리만 로그 출력
                if (/^(INSERT|UPDATE|DELETE)\s+/i.test(cleanedSql)) {
                    const formattedSQL = format(cleanedSql, { language: 'mysql' });

                    logger.verbose('*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-* [SQL INSERT QUERY]');
                    logger.verbose(`\n${formattedSQL}`);
                    logger.verbose('--*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-');
                    logger.verbose(`*-                                                -*`);

                    // 3. 바인딩 파라미터 (있으면 출력)
                    if (queryObj?.bind) {
                        logger.verbose(`[Bind Params] ${JSON.stringify(queryObj.bind)}`);
                    }

                }
            }
        } catch (err) {
            logger.warn(`[SQL Format Error] ${err.message}`);
            logger.verbose(`[SQL Raw] ${sql}`);
        }
    },

    host: SET_DB_HOST,
    dialect: "mysql",
    timezone: "+09:00",
    define: {
        charset: "utf8mb4",
        collate: "utf8mb4_general_ci"
    },

    dialectOptions: {
		dateStrings: true,
		typeCast: true,
        supportBigNumbers: true,
        enableKeepAlive: true,
        decimalNumbers: true
        // ssl: "Amazon RDS"
    },

    pool: {
        max: 20, // maximum number of connections in the pool
        min: 0, // minimum number of connections in the pool
        acquire: 30000, // maximum time, in milliseconds, that a connection can be idle before being released
        idle: 10000 // maximum time, in milliseconds, that a connection can be idle before being closed
    }
});

const initialize = async () => {
    try {
        await databaseObj.authenticate();

        logger.info(`DB - Connection has been established successfully.`);

        // ! force: true 옵션 절대 사용 금지 (데이터 날라감)
        //await databaseObj.sync();

        //log.info("DB - Resync successfully.");

        // initializeFK();
    } catch (error) {
        logger.error(`DB - ERROR: Unable to connect to the database (error: ${error.stack})`);
    }
};


const query = databaseObj.query.bind(databaseObj);
const transaction = databaseObj.transaction.bind(databaseObj);

export default {
  initialize,
  query,
  transaction
}
