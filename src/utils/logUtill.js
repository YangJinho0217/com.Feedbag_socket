import winston from 'winston';
import winstonDaily from 'winston-daily-rotate-file';
import process from 'process';
import moment from "moment-timezone";
import util from 'util';

const { combine, timestamp, label, printf } = winston.format;

//* 로그 파일 저장 경로 → 루트 경로/logs 폴더
const logDir = `${process.cwd()}/logs`;

//* log 출력 포맷 정의 함수
const logFormat = printf(({ level, message, label, timestamp }) => {

   const logMessage = message || "No message provided";

   // 메시지가 객체라면 문자열화
   const formattedMessage = typeof logMessage === "object"
       ? util.inspect(logMessage, { depth: null })
       : logMessage;

   return `${timestamp} ${level}: ${formattedMessage}`;
});

const formatTimestamp = () => {
   return `[${moment.tz("Asia/Seoul").format("HH:mm:ss.SSS")}]`;
};

const winstonConfig = {
   levels: {
       error: 0,
       warn: 1,
       info: 2,
       http: 3,
       verbose: 4,
       debug: 5,
       silly: 6,
       yell: 7,
   },
   colors: {
       error: "red",
       warn: "yellow",
       info: "green",
       data: "magenta",
       verbose: "cyan",
       debug: "blue",
       silly: "grey",
   },
};

winston.addColors(winstonConfig.colors);

const logger = winston.createLogger({
   levels: winstonConfig.levels,
   format: combine(timestamp({ format: formatTimestamp }), logFormat),
   transports: [
      
      new winstonDaily({
         level: 'yell', // info 레벨에선
         datePattern: 'YYYY-MM-DD', // 파일 날짜 형식
         dirname: logDir, // 파일 경로
         filename: `%DATE%.log`, // 파일 이름
         maxFiles: 15, // 최근 30일치 로그 파일을 남김
         zippedArchive: true,
      }),
      
      new winstonDaily({
         level: 'error', // error 레벨에선
         datePattern: 'YYYY-MM-DD',
         dirname: logDir + '/error', // /logs/error 하위에 저장
         filename: `%DATE%.error.log`, // 에러 로그는 2020-05-28.error.log 형식으로 저장
         maxFiles: 15,
         utc : true,
         zippedArchive: true,
      }),
   ],
   //* uncaughtException 발생시 파일 설정
   exceptionHandlers: [
      new winstonDaily({
         level: 'error',
         datePattern: 'YYYY-MM-DD',
         dirname: logDir,
         filename: `%DATE%.exception.log`,
         maxFiles: 15,
         utc : true,
         zippedArchive: false,
      }),
   ],
});

logger.add(
   new winston.transports.Console({
       handleExceptions: true,
       handleRejections: true,
       level: "yell",
       format: winston.format.combine(
           winston.format.colorize(),
           logFormat,
       ),
   }),
);

export  {
   logger
}