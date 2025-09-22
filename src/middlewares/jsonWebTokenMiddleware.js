import jwt from 'jsonwebtoken';
import { key } from '../config/jwtConfig.js';
import { STATUS_FAILED } from "./resultMiddleware.js";

const token = {
    create: (user) => {
        try {
            return jwt.sign(user, key(), {
                // expiresIn: '1m'
            });
        } catch(err) {
            console.error('Token creation error:', err);
            return null;
        }
    },

    verify: async (req, res, next) => {
        try {
            // 1. 헤더에서 토큰 확인
            let tokenString = req.headers.authorization;

            // 2. 헤더에 없으면 쿠키에서 확인
            if (!tokenString && req.cookies && req.cookies.authorization) {
                tokenString = req.cookies.authorization;
            }

            if (!tokenString) {
                return res.status(401).json({
                    status: STATUS_FAILED,
                    data: 'do_not_match_token',
                });
            }

            // Bearer prefix 제거
            if (tokenString.startsWith('Bearer ')) {
                tokenString = tokenString.slice(7, tokenString.length);
            }

            const decoded = jwt.verify(tokenString, key());
            req.user = decoded;
            return next();
        } catch(err) {
            if(err.name === 'TokenExpiredError') {
                return res.status(401).json({
                    status: STATUS_FAILED,
                    data: 'Expired_token'
                });
            } else {
                return res.status(401).json({
                    status: STATUS_FAILED,
                    data: '유효하지 않은 토큰입니다.'
                });
            }
        }
    },

    verifyJWT: (tokenString) => {
        return jwt.verify(tokenString, key());
    },

    decode: (tokenString) => {
        try {
            return jwt.decode(tokenString);
        } catch (err) {
            console.error('Token decode error:', err);
            return null;
        }
    }
}

export { token };
