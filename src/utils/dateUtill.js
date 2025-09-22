import moment from "moment";

const datetime_format_full = 'YYYYMMDDHHmmssSSS';
const datetime_format = 'YYYY-MM-DD HH:mm:ss';
const date_format = 'YYYY-MM-DD';
const time_format = 'HH:mm:ss';
const date_start_format = 'YYYY-MM-DD 00:00:01';
const date_end_format = 'YYYY-MM-DD 23:59:59';
const date_zero_format = 'YYYY-MM-DD 23:59:59';
const date_scehdule_format = 'YYYY-MM-DD HH:mm:ss';
const date_int_format = 'YYYYMMDDHHmm'


const getFormatDate = (format) => {
    const currentDate = new Date();
    return moment(currentDate).format(format);
}

const getIntFormatDate = (date) => {
    // const currentDate = new Date();
    return moment.utc(date).format(date_int_format);
}

const getDatetimeFull = () => {
    return getFormatDate(datetime_format_full);
}

const getDatetime = () => {
    return getFormatDate(datetime_format);
}

const getDate = () => {
    return getFormatDate(date_format);
}

const getTime = () => {
    return getFormatDate(time_format);
}

const getCurstomFormatDate = (format) => {
    return getFormatDate(format);
}

const getStartDate = (date) => {
    const tmpDate = new Date(date);
    return moment(tmpDate).format(date_start_format);
}

const getScehduleDate = (date) => {
    const tmpDate = new Date(date);
    return moment(tmpDate).format(date_scehdule_format);
}

const getEndDate = (date) => {
    const tmpDate = new Date(date);
    return moment(tmpDate).format(date_end_format);
}
const getStartofMonth = (date) => {
    var tmpDate = new Date(date);
    tmpDate.setDate(1)
    return moment(tmpDate).format(date_start_format);
}

const getEndofMonth = (date) => {
    var tmpDate = new Date(date);
    var lastDayOfMonth = new Date(tmpDate.getFullYear(), tmpDate.getMonth()+1, 0)
    return moment(lastDayOfMonth).format(date_end_format);
}
const getZeroDate = (date) => {
    const tmpDate = new Date(date);
    return moment(tmpDate).format(date_zero_format);
}

const getCurrentDate = () => {
    return moment().add(0, 'seconds').unix();
}

const timestampNow = async () => {
    try {
        const { data } = await axios.get(
        'https://ntp.metapoket.app/ntp/v1/timeinfo'
        )
        return data.timestamp
    } catch (ex) {
        let date_timestamp = new Date()
        const timestampSeconds = Math.floor(date_timestamp.getTime() / 1000)
        return timestampSeconds
    }
}

const appendCurrentTime = (dateStr) => {
    const currentTime = moment(); // 현재 시간
    const dateWithTime = moment(dateStr).set({
        hour: currentTime.hour(),
        minute: currentTime.minute(),
        second: currentTime.second(),
    });
    return dateWithTime.format('YYYY-MM-DD HH:mm:ss');
};


const searchSportsDate = (dateStr) => {
  const startKST = moment.tz(dateStr + ' 00:00:00', 'Asia/Seoul');
  const endKST = startKST.clone().endOf('day'); // 23:59:59

  const startTimeinfo = startKST.clone().subtract(9, 'hours').format('YYYYMMDDHHmm');
  const endTimeinfo = endKST.clone().subtract(9, 'hours').format('YYYYMMDDHHmm');

  return { startTimeinfo, endTimeinfo };
};

const convertUtcToKst = (date) => {
    return moment.utc(date).tz('Asia/Seoul').format(datetime_format);
}

export {
    getDatetimeFull,
    getDatetime,
    getDate,
    getTime,
    getCurstomFormatDate,
    getStartDate,
    getEndDate,
    getCurrentDate,
    timestampNow,
    getZeroDate,
    getStartofMonth,
    getEndofMonth,
    getScehduleDate,
    appendCurrentTime,
    getIntFormatDate,
    searchSportsDate,
    convertUtcToKst
}