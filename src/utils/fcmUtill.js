

import admin from "firebase-admin";
// import serviceKey from '../../serviceAccountKey.json' with { type : "json"};
// import { logger } from './src/utils/logUtill.js';

const createAuthCode = async () => {
    const max = 999999;
    const random_number = Math.floor(Math.random() * max).toString().padStart(6, '0');

    return random_number;
}

const fcm_notification = async (set) => {
    try {
        let title = set.title;
        let body = set.body;
        let count = set.count;
        let token = set.fcm_token;
        let custom = set.data;
        let type = set.type;

        // if (!admin.apps.length) {
        //     admin.initializeApp({
        //         credential: admin.credential.cert(serviceKey),
        //     });
        // }

        let message = {
            token,
            android: {
                priority: 'high',
            },
            apns: {
                headers: {
                    'apns-priority': '10',
                },
                payload: {
                    aps: {
                        alert: {
                            title,
                            body,
                        },
                        badge : count,
                        sound: 'default',
                        'content-available': 1,
                    },
                },
            },
            // notification: {
            //     title,
            //     body,
            // },
            data: {},
        };

        // 타입에 따라 data 설정
        switch (type) {
            case 'follow':
                message.data = {
                    title : title,
                    body : body,
                    following_id: `${custom.following_id}`,
                    follower_id: `${custom.follower_id}`,
                    notification_id : `${custom.notification_id}`,
                    type: 'follow',
                };
                break;
            case 'post_like':
                message.data = {
                    title : title,
                    body : body,
                    post_id: `${custom.post_id}`,
                    notification_id : `${custom.notification_id}`,
                    type: 'post_like',
                };
                break;
            case 'comment_like':
                message.data = {
                    title : title,
                    body : body,
                    post_id: `${custom.post_id}`,
                    comment_id: `${custom.comment_id}`,
                    notification_id : `${custom.notification_id}`,
                    type: 'comment_like',
                };
                break;
            case 'comment':
                message.data = {
                    title : title,
                    body : body,
                    post_id: `${custom.post_id}`,
                    comment_id: `${custom.comment_id}`,
                    notification_id : `${custom.notification_id}`,
                    type: 'comment',
                };
                break;
        }

        const response = await admin.messaging().send(message);
        console.log('Successfully sent message:', response);

        return 200;
    } catch (error) {
        console.log(error);
        return 400;
    }
};


export {
    createAuthCode,
    fcm_notification
}