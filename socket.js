import { Server } from "socket.io";
import { token } from "./src/middlewares/jsonWebTokenMiddleware.js";
import db from "./src/config/sequelize.js"
import http from "http";
import { API_CALL_SUCCESS, STATUS_FAILED, STATUS_OK } from "./src/middlewares/resultMiddleware.js";
import { StatusCodes } from "http-status-codes";
import { logger } from "./src/utils/logUtill.js";
import { getDatetime } from "./src/utils/dateUtill.js";

const initialize = async () => {

    const httpServer = http.createServer(); // 필요 시 express 서버로 넘길 수도 있음
    const io = new Server(httpServer, {
        path : '/feedbag/socket',
        cors: { 
            origin: '*',
            methods: ["GET", "POST"],
            credentials: true,
        }
    });

    // ✅ 소켓 연결 시 토큰 검증
    io.use(async (socket, next) => {

        const tokenString = socket.handshake.auth?.token;

        if (!tokenString) {
            return next(new Error("Authentication error: no token"));
        }

        try {
            const payload = token.verifyJWT(tokenString); // ✅ 재사용
            socket.user_id = payload.user_id; // ✅ 이후 user_id로 채팅 식별

            if(socket.user_id) {
                let selected = await db.query(
                    `SELECT A.img
                          , B.img AS insignia_img
                     FROM user A
                     JOIN insignia B ON A.insignia_level = B.insignia_level
                     WHERE A.id = ?;`, {
                        replacements : [socket.user_id],
                        type : 'SELECT'
                     }
                )

                socket.nick_name = payload.nick_name;
                socket.img = selected[0].img;
                socket.insignia_img = selected[0].insignia_img;

            }
            next();
        } catch (err) {
            // console.log(err);
            console.error("JWT Error:", err.message);
            return next(new Error("Authentication error: invalid token"));
        }

    });

    io.on("connection", (socket) => {

        const userId = socket.user_id;
        logger.info(`userId : ${userId} connected`);

        // room JOIN Method
        socket.on("joinRoom", async ({ roomId }) => {
            
            // TODO: DB Transaction
            let conn = undefined;

            try { 
            
                logger.info("--*-*-*-*-*-*-*-*- JOIN ROOM EVENT -*-*-*-*-*-*-*-*-")
                logger.info(`user_id = ${userId} joined room_id = ${roomId}`)
                logger.info("*-                                                -*")

                let sports = await db.query(
                    `SELECT COUNT(id) AS count
                     FROM sports
                     WHERE sports_event_id = ?;`, {
                        replacements : [roomId],
                        type : 'SELECT'
                     }
                )

                if(sports[0].count < 1) {
                    return socket.emit('joinError', { status : STATUS_FAILED, data : {code : StatusCodes.BAD_REQUEST, msg : 'not_found_sports'}});
                } 
                
                let room = await db.query(
                    `SELECT COUNT(id) AS count
                     FROM socket_room
                     WHERE room_name = ?;`, {
                        replacements : [roomId],
                        type : 'SELECT'
                     }
                )

                socket.data.roomId = roomId;
                socket.join(roomId);

                const socketRoomSet = io.sockets.adapter.rooms.get(roomId); // roomId에 해당하는 소켓 Set
                const userList = [];
                if (socketRoomSet) {
                    for (const socketId of socketRoomSet) {
                        const s = io.sockets.sockets.get(socketId);
                        if (s && s.user_id) {
                            userList.push({
                                id: s.user_id,
                                nick_name: s.nick_name,
                                img: s.img,
                                insignia_img : s.insignia_img
                            });
                        }
                    }
                }
                
                io.to(roomId).emit("roomUsers", userList);
                
                conn = await db.transaction();

                if(room[0].count < 1) {

                    await db.query(
                        `INSERT INTO socket_room(room_name)
                         VALUES(?);`, {
                            replacements : [roomId],
                            type : 'INSERT',
                            transaction : conn
                        }
                    );

                    await db.query(
                        `INSERT INTO socket_room_user(room_id, user_id, is_active)
                         VALUES(?,?,?);`, {
                            replacements : [roomId, userId, 1],
                            type : 'INSERT',
                            transaction : conn
                         }
                    )

                } else {

                    await db.query(
                        `INSERT INTO socket_room_user(room_id, user_id, is_active)
                         VALUES(?,?,?)
                         ON DUPLICATE KEY UPDATE is_active = ?;`, {
                            replacements : [roomId, userId, 1, 1],
                            type : 'INSERT',
                            transaction : conn
                         }
                    )

                    socket.data.roomId = roomId;
                    socket.join(roomId);

                    let message = await db.query(
                        `SELECT A.room_id
                              , A.sender_id
                              , B.img
                              , B.nick_name
                              , C.img AS insignia_img
                              , A.content
                              , A.created_at
                         FROM socket_message A
                         JOIN user B ON A.sender_id = B.id
                         JOIN insignia C ON B.insignia_level = C.insignia_level
                         LEFT JOIN user_block UB1 ON UB1.user_id = ? AND UB1.block_user_id = A.sender_id
                         LEFT JOIN user_block UB2 ON UB2.user_id = A.sender_id AND UB2.block_user_id = ?
                         WHERE A.room_id = ?
                         AND UB1.block_user_id IS NULL
                         AND UB2.block_user_id IS NULL
                         ORDER BY A.created_at DESC
                         LIMIT 0, 10;`, {
                            replacements : [userId, userId, roomId],
                            type : 'SELECT'
                         }
                    )

                    const formattedMessages = message.map(msg => ({
                        ...msg,
                        from: msg.sender_id
                    }));

                    socket.emit('roomMessage', formattedMessages);
                    // 여기서 메시지 정보 가져오기
                }

                await conn.commit();
            } catch(error) {
                await conn.rollback();
                logger.error(`WebServer - ERROR: ${error.message} (stack: ${error.stack})`);

                socket.emit('joinError', {
                    status: STATUS_FAILED,
                    data: { code: error?.status || StatusCodes.INTERNAL_SERVER_ERROR, msg: error?.message || error },
                });
            }
            
        });

        /**
         * * User Blcok List
         */
        socket.on("blockList", async() => {

            try {
                const blockList = await db.query(`
                    SELECT A.block_user_id, B.nick_name
                    FROM user_block A
                    JOIN user B ON A.blocked_id = B.id
                    WHERE A.user_id = ?;`,{
                        replacements: [userId], 
                        type: "SELECT"
                    }
                );

                console.log("======================================= blockList : ", blockList);
                socket.emit("blockList", blockList);

            } catch(error) {

                logger.error(`WebServer - ERROR: ${error.message} (stack: ${error.stack})`);
                socket.emit('blockListError', {status: STATUS_FAILED, data: { code: error?.status || StatusCodes.INTERNAL_SERVER_ERROR, msg: error?.message || error }});
            }
        })

        // Chat Method
        socket.on("chat", async ({ roomId, message }) => {
            
            console.log(`[${roomId}] ${userId}: ${message}`);

            // TODO: DB Transaction
            let conn = undefined;
            conn = await db.transaction();

            try {

                // 유저 정보 가져오기
                const userInfo = {
                    img: socket.img,
                    nick_name: socket.nick_name,
                    insignia_img: socket.insignia_img
                };

                // 메시지 전송 시 유저 정보 포함
                io.to(roomId).emit("chat", {
                    from: userId,
                    nick_name: userInfo.nick_name,
                    img: userInfo.img,
                    insignia_img: userInfo.insignia_img,
                    content: message,
                    created_at: getDatetime(new Date()),
                    roomId
                });

                // TODO: DB 저장 가능
                await db.query(
                    `INSERT INTO socket_room_user(room_id, user_id, is_active)
                     VALUES(?,?,?)
                     ON DUPLICATE KEY UPDATE is_active = ?;`, {
                        replacements : [roomId, userId, 1, 1],
                        type : 'INSERT',
                        transaction : conn
                     }
                )
                
                await db.query(
                    `INSERT INTO socket_message(room_id, sender_id, content)
                    VALUES(?,?,?);`, {
                        replacements : [roomId, userId, message],
                        type : 'INSERT',
                        transaction : conn
                    }
                )

                await conn.commit();

            } catch(error) {
                await conn.rollback();
                logger.error(`WebServer - ERROR: ${error.message} (stack: ${error.stack})`);

                socket.emit('chatError', {
                    status: STATUS_FAILED,
                    data: { code: error?.status || StatusCodes.INTERNAL_SERVER_ERROR, msg: error?.message || error },
                });
            }

        });

        // loadPagingMessage Method
        socket.on('loadOlderMessages', async ({ roomId, page_no }) => {
            
            try {

                let page_limit = 10;
                let offset = 0;

                if (page_no == 0) {
                    page_no = 1;
                }

                offset = (page_no - 1) * page_limit;

                let message = await db.query(
                    `SELECT A.room_id
                          , A.sender_id
                          , B.img
                          , B.nick_name
                          , C.img AS insignia_img
                          , A.content
                          , A.created_at
                     FROM socket_message A
                     JOIN user B ON A.sender_id = B.id
                     JOIN insignia C ON B.insignia_level = C.insignia_level
                     WHERE A.room_id = ?
                     ORDER BY A.created_at DESC
                     LIMIT ?, ?;`, {
                        replacements : [roomId, offset, page_limit],
                        type : 'SELECT'
                     }
                )

                const formattedMessages = message.map(msg => ({
                    ...msg,
                    from: msg.sender_id
                }));

                socket.emit('roomMessage', formattedMessages);

            } catch(error) {
                logger.error(`WebServer - ERROR: ${error.message} (stack: ${error.stack})`);

                socket.emit('loadOlderMessagesError', {
                    status: STATUS_FAILED,
                    data: { code: error?.status || StatusCodes.INTERNAL_SERVER_ERROR, msg: error?.message || error },
                });
            }
        });

        socket.on("disconnect", async () => {

            const roomId = socket.data.roomId;

            if(roomId != undefined) {
                try {

                    const room = io.sockets.adapter.rooms.get(roomId);
                    const userIds = [];

                    if (room) {
                        for (const socketId of room) {
                            const s = io.sockets.sockets.get(socketId);
                            userIds.push(s.user_id);
                        }
                    }

                    io.to(roomId).emit("roomUsers", userIds);

                    // TODO: DB 저장 가능
                    await db.query(
                        `UPDATE socket_room_user
                         SET is_active = 0
                         WHERE room_id = ?
                         AND user_id = ?;`, {
                            replacements : [roomId, userId],
                            type : 'UPDATE'
                        }
                    )

                    console.log(`UserId : ${userId} RoomId : ${socket.data.roomId} disconnected`);

                } catch(error) {
                    logger.error(`WebServer - ERROR: ${error.message} (stack: ${error.stack})`);

                    socket.emit('disconnectError', {
                        status: STATUS_FAILED,
                        data: { code: error?.status || StatusCodes.INTERNAL_SERVER_ERROR, msg: error?.message || error },
                    });
                }
            }
        });

        socket.on("userBlock", async ({roomId, blockUserId}) => {

            let conn = undefined;

            try {
                // 이미 차단되어 있는지 확인
                const [exists] = await db.query(`
                    SELECT COUNT(*) AS count
                    FROM user_block
                    WHERE user_id = ? AND block_user_id = ?;`, {
                        replacements: [userId, blockUserId],
                        type: 'SELECT'
                    }
                );

                // let selected_blockUser = await db.query(`
                //     SELECT nick_name
                //     FROM user
                //     WHERE id = ?;`, {
                //         replacements : [blockUserId],
                //         type : 'SELECT'
                // });

                // const block_user_nickname = selected_blockUser[0].nick_name;

                if (exists.count > 0) {
                    // 채팅 차단 시 해당 채팅방 내 시스템 메시지 제공 ( 시스템 타입 제공 가능 여부 )
                    io.to(roomId).emit("chat", {
                        from: userId,
                        nick_name: 'System',
                        img : null,
                        insignia_img : null,
                        content: `${block_user_nickname}님을 이미 차단했습니다.`,
                        created_at: getDatetime(new Date()),
                        roomId,
                        system : true
                    });
                    return socket.emit('userBlockError', { status: STATUS_FAILED, data: { code: StatusCodes.CONFLICT, msg: 'already_blocked' }});
                }

                conn = await db.transaction();
                
                // 차단 등록
                await db.query(`
                    INSERT INTO user_block(user_id, block_user_id)
                    VALUES(?, ?);`, {
                        replacements: [userId, blockUserId],
                        type: 'INSERT',
                        transaction : conn
                    }
                );

                const blockList = await db.query(`
                    SELECT A.block_user_id, B.nick_name
                    FROM user_blcok A
                    JOIN user B ON A.block_user_id = B.id
                    WHERE A.user_id       = ?
                      AND A.block_user_id = ?;`,{
                        replacements: [userId, blockUserId], 
                        type: "SELECT",
                        transaction : conn
                    }
                );
            
                // 채팅 차단 시 해당 채팅방 내 시스템 메시지 제공 ( 시스템 타입 제공 가능 여부 )
                io.to(roomId).emit("chat", {
                    from: userId,
                    nick_name: 'System',
                    img : null,
                    insignia_img : null,
                    content: `${blockList[0].nick_name} 님을 차단했습니다.`,
                    created_at: getDatetime(new Date()),
                    roomId,
                    system : true
                });

                socket.emit("blockList", blockList);

            } catch (error) {
                logger.error(`WebServer - ERROR: ${error.message} (stack: ${error.stack})`);
                socket.emit('userBlockError', {
                    status: STATUS_FAILED,
                    data: { code: error?.status || StatusCodes.INTERNAL_SERVER_ERROR, msg: error?.message || error },
                });
            }
        });

        socket.on("userReport", async ({roomId, reportedId, reason}) => {
            try {

                // console.log(roomId);
                // console.log(reportedId);
                // console.log(reason);
                // console.log(userId);
                // 이미 신고했는지 확인
                const [exists] = await db.query(`
                    SELECT COUNT(*) AS count
                    FROM socket_report
                    WHERE room_id = ? AND user_id = ? AND reported_id = ?;`, {
                        replacements: [roomId, userId, reportedId],
                        type: 'SELECT'
                    }
                );

                // let report_user_nickname;

                let selected_ReportUser = await db.query(`
                    SELECT nick_name
                    FROM user
                    WHERE id = ?;`, {
                        replacements : [reportedId],
                        type : 'SELECT'
                });

                const report_user_nickname = selected_ReportUser[0].nick_name;

                if (exists.count > 0) {

                    io.to(roomId).emit("chat", {
                        from: userId,
                        nick_name: 'System',
                        img : null,
                        insignia_img : null,
                        content: `${report_user_nickname}님을 이미 신고했습니다.`,
                        created_at: getDatetime(new Date()),
                        roomId,
                        system : true
                    });

                    return socket.emit('userReportError', { status: STATUS_FAILED, data: { code: StatusCodes.CONFLICT, msg: 'already_reported' }});
                }


                // 채팅 차단 시 해당 채팅방 내 시스템 메시지 제공 ( 시스템 타입 제공 가능 여부 )
                io.to(roomId).emit("chat", {
                    from: userId,
                    nick_name: 'System',
                    img : null,
                    insignia_img : null,
                    content: `${report_user_nickname}님을 신고했습니다.`,
                    created_at: getDatetime(new Date()),
                    roomId,
                    system : true
                });

                // 신고 등록
                await db.query(`
                    INSERT INTO socket_report(room_id, user_id, reported_id, reason)
                    VALUES(?, ?, ?, ?);`, {
                        replacements: [roomId, userId, reportedId, reason],
                        type: 'INSERT'
                    }
                );

                socket.emit('userReported', { status: STATUS_OK, data: API_CALL_SUCCESS});

            } catch (error) {
                logger.error(`WebServer - ERROR: ${error.message} (stack: ${error.stack})`);
                socket.emit('userReportError', {
                    status: STATUS_FAILED,
                    data: { code: error?.status || StatusCodes.INTERNAL_SERVER_ERROR, msg: error?.message || error },
                });
            }
        });
    });

    

    httpServer.listen(4078, () => {
        console.log("🚀 소켓 서버 실행 중 on http://localhost:4078/feedbag/socket");
    });

};

initialize();
