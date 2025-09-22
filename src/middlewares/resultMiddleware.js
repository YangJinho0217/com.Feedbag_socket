const SERVER_STATUS_OK = "SERVER API STATUS OK";
const SERVER_STATUS_FAILED = "SERVER API STATUS FAILED";

const STATUS_OK = "OK";
const STATUS_FAILED = "FAILED";
const REQUEST_ERROR = "REQUEST ERROR";
const SYSTEM_ERROR = "SYSTEM ERROR : REASON NOT FOUND";
const DO_NOT_MATCH = "DO NOT MATCH";
const API_CALL_SUCCESS = "Success";


const SUCCESS = 200;
const SERVER_ERROR = 500;
const NOTFOUND = 404;

const t = (text) => {
    const result = `${REQUEST_ERROR} -------> ${text}`;
    return result;
}

const dnt = (text) => {
    const result = `${DO_NOT_MATCH} -------> ${text}`;
    return result;
}

export {
    t,
    dnt,
    STATUS_OK,
    STATUS_FAILED,
    SUCCESS,
    SERVER_ERROR,
    NOTFOUND,
    REQUEST_ERROR,
    SERVER_STATUS_OK,
    SERVER_STATUS_FAILED,
    SYSTEM_ERROR,
    DO_NOT_MATCH,
    API_CALL_SUCCESS
}
