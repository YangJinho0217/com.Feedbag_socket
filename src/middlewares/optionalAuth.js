const jwt = require('jsonwebtoken');
const FCMService = require('../services/fcmService');

const optionalAuthenticate = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1] || null;
        const deviceToken = req.headers['device-token'] || null;

        // 토큰이 없으면 비회원으로 간주
        if (!token) {
            req.user = null;
            return next();
        }

        // 토큰이 있으면 검증
        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = decoded;
        } catch (error) {
            console.warn('JWT 검증 실패 (비회원 처리):', error.message);
            req.user = null;
            return next(); // 비회원으로 통과
        }

        // 모바일/태블릿이라면 deviceToken 검증
        if (deviceToken) {
            try {
                const storedFcmToken = await FCMService.getUserDeviceToken(req.user.userId, deviceToken);
                if (!storedFcmToken) {
                    console.warn('FCM 토큰 불일치 (비회원 처리)');
                    req.user = null; // 디바이스 토큰 유효하지 않으면 비회원처럼 처리
                }
            } catch (error) {
                console.error('FCM 토큰 검증 중 오류:', error);
                req.user = null;
            }
        }

        next();
    } catch (error) {
        console.error('optionalAuthenticate 오류:', error);
        req.user = null;
        next();
    }
};

module.exports = { optionalAuthenticate };