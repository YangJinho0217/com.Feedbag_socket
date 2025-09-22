import util from "util";
import path from "path";
import multer from "multer";
import multerS3 from "multer-s3";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import config from "../config/envConfig.js"

const bucket = config.AWS_BUCKET_NAME;
const region = config.AWS_REGION;
const s3client = new S3Client({
	region: region,
	credentials: {
		accessKeyId: config.AWS_ACCESS_KEY,
		secretAccessKey: config.AWS_SECRET_ACCESS_KEY,
	}
});

// 20MB로 제한
const MAX_FILE_SIZE = 20 * 1024 * 1024;

const post = 'bmp/post/';
const user = 'bmp/user/';
const comment = 'bmp/comment/';
const notice = 'bmp/notice/';
const event = 'bmp/event/';
const img = 'bmp/img/';

const uploadPosts = util.promisify(
	multer({
		storage: multerS3({
			s3: s3client,
			bucket: bucket,
			contentType: multerS3.AUTO_CONTENT_TYPE,
			metadata: (req, file, cb) => {
				cb(null);
			},
			key: (req, file, cb) => {
				const timestamp = Math.floor(+new Date() / 1000);
				const originalName = file.originalname;
				const ext = path.extname(file.originalname); // 파일 확장자 가져오기
                let filename = `${post}${timestamp}_${originalName}`;
				cb(null, filename);
			}
		}),
		limits: {
			fileSize: MAX_FILE_SIZE
		}
	}).array("file")
);

const uploadComment = util.promisify(
	multer({
		storage: multerS3({
			s3: s3client,
			bucket: bucket,
			contentType: multerS3.AUTO_CONTENT_TYPE,
			metadata: (req, file, cb) => {
				cb(null);
			},
			key: (req, file, cb) => {
				const timestamp = Math.floor(+new Date() / 1000);
				const originalName = file.originalname;
				const ext = path.extname(file.originalname); // 파일 확장자 가져오기
                let filename = `${comment}${timestamp}_${originalName}`;
				cb(null, filename);
			}
		}),
		limits: {
			fileSize: MAX_FILE_SIZE
		}
	}).array("file")
);


const uploadProfile = util.promisify(
	multer({
		storage: multerS3({
			s3: s3client,
			bucket: bucket,
			contentType: multerS3.AUTO_CONTENT_TYPE,
			metadata: (req, file, cb) => {
				cb(null);
			},
			key: (req, file, cb) => {
				// let filename = DIR + prefix + '_img' + path.extname(file.originalname);
				const timestamp = Math.floor(+new Date() / 1000);
				const originalName = file.originalname;
				const ext = path.extname(file.originalname); // 파일 확장자 가져오기
                let filename = `${user}${timestamp}_${originalName}`;
				cb(null, filename);
			}
		}),
		limits: {
			fileSize: MAX_FILE_SIZE
		}
	}).array("file")
);

const uploadNotice = util.promisify(
	multer({
		storage: multerS3({
			s3: s3client,
			bucket: bucket,
			contentType: multerS3.AUTO_CONTENT_TYPE,
			metadata: (req, file, cb) => {
				cb(null);
			},
			key: (req, file, cb) => {
				const timestamp = Math.floor(+new Date() / 1000);
				const originalName = file.originalname;
                let filename = `${notice}${timestamp}_${originalName}`;
				cb(null, filename);
			}
		}),
		limits: {
			fileSize: MAX_FILE_SIZE
		}
	}).array("file")
);

const uploadEvent = util.promisify(
	multer({
		storage: multerS3({
			s3: s3client,
			bucket: bucket,
			contentType: multerS3.AUTO_CONTENT_TYPE,
			metadata: (req, file, cb) => {
				cb(null);
			},
			key: (req, file, cb) => {
				const timestamp = Math.floor(+new Date() / 1000);
				const originalName = file.originalname;
                let filename = `${event}${timestamp}_${originalName}`;
				cb(null, filename);
			}
		}),
		limits: {
			fileSize: MAX_FILE_SIZE
		}
	}).array("file")
);

export {
    uploadPosts,
    uploadProfile,
	uploadComment,
	uploadNotice,
	uploadEvent
}
