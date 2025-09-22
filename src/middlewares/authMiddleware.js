const jwt = require('jsonwebtoken');
const FCMService = require('../services/fcmService');

const authenticateUser = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        const deviceToken = req.headers['device-token'] || null;

        if (!token) {
            return res.status(401).json({ success: false, message: 'Unauthorized: Missing JWT token' });
        }


        // JWT 토큰 검증
        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (error) {
            console.error('JWT 검증 실패:', error);
            return res.status(401).json({ success: false, message: 'Unauthorized: Invalid token' });
        }

        req.user = decoded;

        // DB에서 FCM 토큰 검증(모바일/태블릿 로그인시)
        if (deviceToken) {
            try {
                const storedFcmToken = await FCMService.getUserDeviceToken(req.user.userId, deviceToken);

                if (!storedFcmToken) {
                    return res.status(403).json({ success: false, message: 'Forbidden: Invalid device token' });
                }
            } catch (error) {
                console.error('FCM 토큰 검증 중 오류 발생:', error);
                return res.status(500).json({ success: false, message: 'Server error: Failed to validate device token' });
            }
        }

        next();
    } catch (error) {
        console.error('Unexpected authentication error:', error);
        res.status(500).json({ success: false, message: 'Server error: Authentication failed' });
    }
};

module.exports = { authenticateUser };  // 객체로 내보냄
